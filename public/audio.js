"use strict";

const Sound = (() => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const musicLevel = 0.47;
  const maxVoices = 8;
  const storagePrefix = "bio-evolution.audio.";
  const preferences = { effects: readPreference("effects"), music: readPreference("music") };
  const voices = new Set();

  let context, effectsBus, musicBus;
  let effectsRequest, effectPack, musicRequest, musicBuffer;
  let musicVoice, musicOffset = 0;
  let nextGameCueAt = 0, effectsGeneration = 0;

  function readPreference(channel) {
    try { return localStorage.getItem(storagePrefix + channel) !== "off"; }
    catch { return true; }
  }

  function setPreference(channel, enabled) {
    preferences[channel] = enabled;
    try { localStorage.setItem(storagePrefix + channel, enabled ? "on" : "off"); }
    catch {}
  }

  function fetchAsset(name) {
    return fetch("/audio/" + name).then(response => {
      if (!response.ok) throw new Error("Unable to load audio: " + name);
      return response;
    });
  }

  function decode(name) {
    return fetchAsset(name)
      .then(response => response.arrayBuffer())
      .then(data => new Promise((resolve, reject) => context.decodeAudioData(data, resolve, reject)));
  }

  function loadEffects() {
    if (!effectsRequest) {
      effectsRequest = Promise.all([
        fetchAsset("effects.json").then(response => response.json()),
        decode("effects.mp3")
      ]).then(([clips, buffer]) => {
        effectPack = { clips, buffer };
      }).catch(() => { effectsRequest = null; });
    }
    return effectsRequest;
  }

  function loadMusic() {
    if (!musicRequest) {
      musicRequest = decode("theme.mp3").then(buffer => {
        musicBuffer = buffer;
        updateMusic();
      }).catch(() => { musicRequest = null; });
    }
  }

  function unlock() {
    if (!AudioContext || document.hidden || (!preferences.effects && !preferences.music)) return;
    if (!context) {
      try { context = new AudioContext(); }
      catch { return; }
      effectsBus = context.createGain();
      effectsBus.gain.value = 0.87;
      musicBus = context.createGain();
      musicBus.gain.value = musicLevel;
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -7;
      limiter.knee.value = 7;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.18;
      effectsBus.connect(limiter);
      musicBus.connect(limiter);
      limiter.connect(context.destination);
      context.onstatechange = updateMusic;
    }
    if (context.state !== "running") context.resume().catch(() => {});
    if (preferences.effects) loadEffects();
    if (preferences.music) loadMusic();
    updateMusic();
  }

  function updateMusic() {
    const shouldPlay = preferences.music && !document.hidden && musicBuffer && context?.state === "running";
    if (shouldPlay && !musicVoice) {
      const source = context.createBufferSource();
      const fade = context.createGain();
      const now = context.currentTime;
      source.buffer = musicBuffer;
      source.loop = true;
      source.connect(fade).connect(musicBus);
      fade.gain.setValueAtTime(0, now);
      fade.gain.linearRampToValueAtTime(1, now + 0.55);
      source.onended = () => { source.disconnect(); fade.disconnect(); };
      source.start(now, musicOffset);
      musicVoice = { source, fade, startedAt: now };
    } else if (!shouldPlay && musicVoice) {
      const { source, fade, startedAt } = musicVoice;
      const now = context.currentTime;
      musicOffset = (musicOffset + now - startedAt) % musicBuffer.duration;
      const fadeInLevel = Math.min(1, (now - startedAt) / 0.55);
      fade.gain.cancelScheduledValues(now);
      fade.gain.setValueAtTime(fadeInLevel, now);
      fade.gain.linearRampToValueAtTime(0, now + 0.18);
      source.stop(now + 0.18);
      musicVoice = null;
    }
  }

  function updateDucking() {
    let duck = 0;
    for (const voice of voices) duck = Math.max(duck, voice.duck);
    const now = context.currentTime;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setTargetAtTime(musicLevel * (1 - duck), now, duck ? 0.055 : 0.24);
  }

  function stopVoice(voice) {
    const now = context.currentTime;
    voices.delete(voice);
    voice.gain.gain.setTargetAtTime(0, now, 0.009);
    voice.source.stop(now + 0.035);
  }

  function stopEffects() {
    effectsGeneration++;
    nextGameCueAt = 0;
    if (!context) return;
    for (const voice of voices) stopVoice(voice);
    updateDucking();
  }

  function playClip(cue, gameCue) {
    if (context.state !== "running" || !effectPack || !Object.hasOwn(effectPack.clips, cue)) return;
    const [offset, duration, duck] = effectPack.clips[cue];
    if (voices.size >= maxVoices) {
      const quietest = [...voices].reduce((a, b) => a.duck <= b.duck ? a : b);
      if (quietest.duck > duck) return;
      stopVoice(quietest);
    }
    const now = context.currentTime;
    const when = gameCue ? Math.max(now, nextGameCueAt) : now;
    if (gameCue) nextGameCueAt = when + 0.14;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = effectPack.buffer;
    source.connect(gain).connect(effectsBus);
    const voice = { source, gain, duck };
    voices.add(voice);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (voices.delete(voice)) updateDucking();
    };
    updateDucking();
    source.start(when, offset, duration);
  }

  function play(cue, gameCue = false) {
    if (!preferences.effects || !context || document.hidden) return;
    if (effectPack) {
      playClip(cue, gameCue);
    } else if (effectsRequest) {
      const requestedAt = performance.now();
      const generation = effectsGeneration;
      effectsRequest.then(() => {
        if (generation === effectsGeneration && !document.hidden && performance.now() - requestedAt < 800) {
          playClip(cue, gameCue);
        }
      });
    }
  }

  function bindControls(effectsButton, musicButton) {
    for (const [button, channel, label] of [[effectsButton, "effects", "音效"], [musicButton, "music", "音乐"]]) {
      const render = () => {
        button.textContent = label + (preferences[channel] ? "：开" : "：关");
        button.setAttribute("aria-pressed", String(preferences[channel]));
      };
      button.addEventListener("click", () => {
        setPreference(channel, !preferences[channel]);
        render();
        if (preferences[channel]) {
          unlock();
          if (channel === "effects") play("click");
        } else if (channel === "effects") stopEffects();
        else updateMusic();
      });
      render();
    }

    document.addEventListener("click", unlock, true);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("visibilitychange", () => {
      if (!context) return;
      if (document.hidden) {
        stopEffects();
        updateMusic();
      } else unlock();
    });
  }

  return { bindControls, play, stopEffects };
})();
