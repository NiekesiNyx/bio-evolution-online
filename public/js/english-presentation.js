/* English presentation for legacy copy emitted by the game and campaign. */
(() => {
  "use strict";

  const i18n = window.I18n;
  const catalog = window.EnglishPresentation;
  if (!i18n || !catalog) return;

  const han = /\p{Script=Han}/u;
  const emojiPrefix = /^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u;
  const slot = /\{v(\d+)\}/g;
  const space = /\s+/g;
  const normalize = text => text.trim().replace(space, " ");
  const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = new Map(Object.entries(catalog.words));
  const exact = new Map();
  const patterns = new Map();
  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  const attributes = ["alt", "title", "placeholder", "aria-label", "data-tip-title", "data-tip-desc"];
  const skipped = "script,style,template,textarea,pre,code,[contenteditable],[data-l10n-user],#btn-lang-toggle";
  const termMatcher = new RegExp(
    [...words.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|"), "gu"
  );

  for (const [source, english] of catalog.exact) {
    exact.set(source, english);
    const normalized = normalize(source);
    if (!exact.has(normalized)) exact.set(normalized, english);
    const bare = source.replace(emojiPrefix, "").trim();
    if (bare !== source && !exact.has(bare)) exact.set(bare, english.replace(emojiPrefix, "").trim());
  }

  function registerPattern(source, english) {
    const fragments = normalize(source).split(slot);
    const anchors = fragments.filter((_, i) => i % 2 === 0)
      .flatMap(value => value.match(/\p{Script=Han}+/gu) || [])
      .sort((a, b) => b.length - a.length);
    if (!anchors.length) return;
    const indices = [];
    const expression = fragments.map((fragment, i) => {
      if (i % 2 === 0) return escapeRegExp(fragment);
      indices.push(Number(fragment));
      return i === fragments.length - 2 && fragments.at(-1) === "" ? "([\\s\\S]*)" : "([\\s\\S]*?)";
    }).join("");
    const anchor = anchors[0];
    const bucket = patterns.get(anchor) || [];
    bucket.push({ regexp: new RegExp("^" + expression + "$", "u"), indices, english });
    patterns.set(anchor, bucket);
  }

  for (const [source, english] of catalog.patterns) {
    registerPattern(source, english);
    const bare = source.replace(emojiPrefix, "").trim();
    if (bare !== source) registerPattern(bare, english.replace(emojiPrefix, "").trim());
  }

  const textCache = new Map();
  function userNames() {
    if (typeof state === "undefined" || !state || state.code === "CAMPAIGN" || state.code === "TUTORIAL") return [];
    return (state.members || []).map(member => member.name).filter(Boolean);
  }

  function translateKnownTerms(text, names) {
    if (!han.test(text)) return text;
    if (names.includes(text.trim())) return text;
    if (exact.has(text) && !/[。！？\n]/.test(text)) return exact.get(text);
    const pieces = names.filter(name => text.includes(name)).sort((a, b) => b.length - a.length);
    const replace = part => part.replace(termMatcher, match => " " + words.get(match) + " ")
      .replace(/[ \t]{2,}/g, " ").replace(/ +([.,;:!?%)\]】])/g, "$1")
      .replace(/([(#\[【]) +/g, "$1")
      .replace(/\b(AI-) +/g, "$1");
    if (!pieces.length) return replace(text).trim();
    const tokens = new RegExp("(" + pieces.map(escapeRegExp).join("|") + ")", "gu");
    return text.split(tokens).map((part, index) => index % 2 ? part : replace(part)).join("").trim();
  }

  function translateLine(source, names, depth = 0) {
    if (!han.test(source)) return source;
    const unnormalized = source.trim();
    if (exact.has(unnormalized)) return exact.get(unnormalized);
    const value = normalize(unnormalized);
    if (exact.has(value)) return exact.get(value);
    const trailingColon = value.match(/^([\s\S]+?)([：:])$/u);
    if (trailingColon && exact.has(trailingColon[1].trim())) {
      return exact.get(trailingColon[1].trim()) + ": ";
    }
    if (depth >= 6) return translateKnownTerms(source, names);
    const translatePart = part => names.includes(part.trim())
      ? part
      : translateLine(part, names, depth + 1);

    if (value === "你's Turn") return i18n.t("game.turn_yours");
    const talent = value.match(/^Talent: (.+)$/u);
    if (talent) return "Talent: " + translatePart(talent[1]);

    const logPrefix = value.match(/^\[R\d+\]\s+/u);
    if (logPrefix) return logPrefix[0] + translatePart(value.slice(logPrefix[0].length));

    for (const [anchor, group] of patterns) {
      if (!value.includes(anchor)) continue;
      for (const { regexp, indices, english } of group) {
        const matched = regexp.exec(value);
        if (!matched) continue;
        const values = {};
        indices.forEach((id, index) => {
          const part = matched[index + 1];
          values[id] = part.trim() === value ? translateKnownTerms(part, names) : translatePart(part);
        });
        return english.replace(slot, (_, id) => values[id]);
      }
    }

    const leadingEmoji = value.match(emojiPrefix);
    if (leadingEmoji && leadingEmoji[0].trim()) {
      const stripped = translatePart(value.slice(leadingEmoji[0].length));
      if (stripped !== value.slice(leadingEmoji[0].length)) return leadingEmoji[0] + stripped;
    }

    const leadingNum = value.match(/^(\d+\.\s+)/u);
    if (leadingNum) {
      const stripped = translatePart(value.slice(leadingNum[0].length));
      if (stripped !== value.slice(leadingNum[0].length)) return leadingNum[0] + stripped;
    }

    if (unnormalized.includes("\n")) {
      return unnormalized.split(/(\n+)/).map((line, index) =>
        index % 2 ? line : translatePart(line)).join("");
    }

    const separator = value.includes(" · ") ? /( · )/u : value.includes(" / ") ? /( \/ )/u : /(、)/u;
    const parts = value.split(separator);
    if (parts.length > 1) {
      return parts.map((part, index) =>
        index % 2 ? (part === "、" ? ", " : part) : translatePart(part)).join("");
    }
    return translateKnownTerms(source, names);
  }

  function translate(source, names) {
    if (!han.test(source)) return source;
    const cacheKey = names.length ? null : source;
    if (cacheKey !== null && textCache.has(cacheKey)) return textCache.get(cacheKey);
    const leading = source.match(/^\s*/u)[0];
    const trailing = source.match(/\s*$/u)[0];
    const english = leading + translateLine(source.trim(), names) + trailing;
    if (cacheKey !== null) {
      if (textCache.size >= 2400) textCache.clear();
      textCache.set(cacheKey, english);
    }
    return english;
  }

  function updateText(node, names, english) {
    const element = node.parentElement;
    if (!element || element.closest(skipped)) return;
    const tracked = textSources.get(node);
    const source = tracked && tracked.display === node.data ? tracked.source : node.data;
    if (!han.test(source)) {
      textSources.delete(node);
      return;
    }
    const isNickname = names.includes(source.trim()) &&
      element.matches(".card-nickname, figcaption, #dice-p1-name, #dice-p2-name");
    let display = english && !isNickname ? translate(source, names) : source;
    if (english && element.matches(".species-name, .sc-callout-name")) {
      display = (catalog.compact && catalog.compact[display.trim()]) || display;
    }
    if (display !== node.data) node.data = display;
    if (display !== source) textSources.set(node, { source, display });
    else textSources.delete(node);
  }

  function updateAttributes(element, names, english) {
    if (element.closest(skipped)) return;
    const previous = attributeSources.get(element) || new Map();
    for (const name of attributes) {
      if (!element.hasAttribute(name)) {
        previous.delete(name);
        continue;
      }
      const current = element.getAttribute(name);
      const tracked = previous.get(name);
      const source = tracked && tracked.display === current ? tracked.source : current;
      const display = english ? translate(source, names) : source;
      if (display !== current) element.setAttribute(name, display);
      if (display !== source) previous.set(name, { source, display });
      else previous.delete(name);
    }
    if (previous.size) attributeSources.set(element, previous);
    else attributeSources.delete(element);
  }

  function walk(root, names, english) {
    if (root.nodeType === Node.TEXT_NODE) {
      updateText(root, names, english);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skipped)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.nodeType === Node.ELEMENT_NODE && node.matches(skipped)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      }
    });
    updateAttributes(root, names, english);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) updateText(node, names, english);
      else updateAttributes(node, names, english);
    }
  }

  // Remain outside the game state and save format. Restore Chinese from the
  // original DOM values when the player switches languages during a match.
  function refresh() {
    walk(document.body, userNames(), i18n.isEnglish());
  }

  const observer = new MutationObserver(mutations => {
    const english = i18n.isEnglish();
    const names = userNames();
    const changed = new Set();
    const changedAttributes = new Set();
    for (const change of mutations) {
      if (change.type === "attributes") changedAttributes.add(change.target);
      if (change.type === "characterData") changed.add(change.target);
      for (const added of change.addedNodes) if (added.isConnected) changed.add(added);
    }
    for (const node of changed) if (node.isConnected) walk(node, names, english);
    for (const element of changedAttributes) if (element.isConnected) updateAttributes(element, names, english);
  });

  try {
    if (!localStorage.getItem("jingshengdao_lang_v1")) i18n.setLang("en-US");
  } catch {
    i18n.setLang("en-US");
  }
  i18n.onChange(refresh);
  refresh();
  observer.observe(document.body, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes
  });
})();
