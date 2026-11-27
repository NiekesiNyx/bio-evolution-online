// ============================================================================
// 5. 真人公屏/私聊
// ============================================================================

function syncChatTargetSelect(selectEl, members, myMemberId) {
  const others = members.filter(m => m.id !== myMemberId);
  const sig = others.map(m => `${m.id}:${m.name}:${m.online ? 1 : 0}`).join("|");
  if (selectEl.dataset.sig === sig) return;
  selectEl.dataset.sig = sig;
  const prev = selectEl.value;
  let html = `<option value="public">公屏（全体真人可见）</option>`;
  others.forEach(m => { html += `<option value="private:${m.id}">私聊 ➔ ${escapeHtml(m.name)}${m.online ? "" : " (离线)"}</option>`; });
  selectEl.innerHTML = html;
  if ([...selectEl.options].some(o => o.value === prev)) selectEl.value = prev;
}

function renderChats(chats, members, myMemberId) {
  syncChatTargetSelect(document.getElementById("wait-chat-target"), members, myMemberId);
  syncChatTargetSelect(document.getElementById("game-chat-target"), members, myMemberId);
  const waitList = document.getElementById("wait-chat-list");
  const gameList = document.getElementById("game-chat-list");
  let hasNew = false, newIncoming = 0;

  if (chats.length === 0) {
    if (lastRenderedChatId === 0) {
      const empty = `<div class="text-center text-[#7d918a] py-8">暂无聊天消息，真人玩家可在此公屏发言或私聊结盟。</div>`;
      waitList.innerHTML = empty; gameList.innerHTML = empty;
    }
    return;
  }
  if (lastRenderedChatId === 0) { waitList.innerHTML = ""; gameList.innerHTML = ""; }

  chats.forEach(c => {
    if (c.id <= lastRenderedChatId) return;
    lastRenderedChatId = c.id;
    hasNew = true;
    if (!c.isSelf) newIncoming++;

    const buildBubble = () => {
      const wrap = document.createElement("div");
      wrap.className = c.isSelf ? "flex flex-col items-end" : "flex flex-col items-start";
      const isPriv = c.channel === "private";
      const header = isPriv ? (c.isSelf ? `[私聊] ➔ ${escapeHtml(c.toName)}` : `[私聊] ${escapeHtml(c.fromName)}`) : escapeHtml(c.fromName);
      const bubbleCls = isPriv
        ? "bg-purple-950/80 border border-purple-400/40 text-purple-100"
        : (c.isSelf ? "bg-[#b89252] text-[#0f1614] font-medium" : "bg-white/10 text-[#f2ead9] border border-white/10");
      wrap.innerHTML = `
        <div class="text-[10px] text-[#8da19a] mb-0.5 px-1">${header} · ${fmtTime(c.ts)}</div>
        <div class="max-w-[88%] px-3 py-1.5 rounded-xl break-words ${bubbleCls}" data-l10n-user>${escapeHtml(c.text)}</div>
      `;
      return wrap;
    };
    waitList.appendChild(buildBubble());
    gameList.appendChild(buildBubble());
  });

  if (hasNew) {
    waitList.scrollTop = waitList.scrollHeight;
    gameList.scrollTop = gameList.scrollHeight;
    if (newIncoming > 0) {
      Sound.play("chat");
      if (state.status === "playing" && activeSideTab !== "chat") {
        unreadChatCount += newIncoming;
        const badge = document.getElementById("chat-unread-badge");
        badge.textContent = String(unreadChatCount);
        badge.classList.remove("hidden");
        const dDot = document.getElementById("drawer-unread-dot");
        if (dDot) { dDot.textContent = String(unreadChatCount); dDot.classList.remove("hidden"); }
      }
    }
  }
}

async function sendChatFrom(inputId, selectId) {
  const inp = document.getElementById(inputId);
  const sel = document.getElementById(selectId);
  const text = inp.value.trim();
  if (!text || !roomCode || !myToken) return;
  const val = sel.value || "public";
  const body = { token: myToken, text, channel: "public" };
  if (val.startsWith("private:")) { body.channel = "private"; body.toMemberId = Number(val.split(":")[1]); }
  inp.value = "";
  try { await apiPost(`/api/rooms/${roomCode}/chat`, body); } catch (e) { showToast(e.message); }
}

