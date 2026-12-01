/* Med Plan Studio — ล็อกอินผ่านแอดมิน + ซิงค์เคสกับเซิร์ฟเวอร์ (Apps Script → Google Drive ของแอดมิน)
   โหลดไฟล์นี้หลังสคริปต์หลักของ index.html (ก่อน </body>) */
(() => {
"use strict";

const API_URL = "https://script.google.com/macros/s/AKfycbzHSR8Y2x0kMzSWVoPKgRs8PVeH3KcISgZpQdlGfLi9-_BGG-6oHiSkmTBaIKmJqyR6/exec"; // URL ที่ได้จากการ Deploy Code.gs

// ไม่เก็บข้อมูลผู้ป่วย/บัญชีลงเครื่อง
const BLOCKED = new Set(["lp_case_logs", "lp_current_user", "lp_local_users_map", "lp_cloud_sync_endpoint"]);
const _set = Storage.prototype.setItem;
Storage.prototype.setItem = function (k, v) { if (this === localStorage && BLOCKED.has(k)) return; return _set.call(this, k, v); };
["lp_current_user", "lp_local_users_map", "lp_cloud_sync_endpoint"].forEach(k => localStorage.removeItem(k));
sessionStorage.removeItem("lp_google_access_token");
appState.currentUser = null;
appState.googleAccessToken = "";
document.getElementById("connectGoogleDriveBtn")?.closest("section")?.classList.add("hidden");

const $ = id => document.getElementById(id);
const isAdmin = () => appState.currentUser?.role === "admin";
const loggedIn = () => Boolean(appState.currentUser && localStorage.getItem("lp_srv_token"));

async function api(action, payload = {}) {
    if (!API_URL.startsWith("https://")) throw new Error("ยังไม่ได้ตั้งค่า API_URL ของเซิร์ฟเวอร์");
    const res = await fetch(API_URL, {
        method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action, token: localStorage.getItem("lp_srv_token") || "", ...payload })
    });
    const d = await res.json();
    if (!d.ok) { if (d.code === "AUTH") clearSession(); throw new Error(d.error || "เซิร์ฟเวอร์ผิดพลาด"); }
    return d;
}

function clearSession() {
    localStorage.removeItem("lp_srv_token");
    ["lp_deleted_case_ids", "lp_case_logs", "lp_gemini_api_keys"].forEach(k => localStorage.removeItem(k));
    if ($("customApiKeyInput")) $("customApiKeyInput").value = "";
    Object.assign(appState, { currentUser: null, caseLogs: [], filledResults: [], extractedCaseMeta: null, currentCaseId: null, finalDocxBlob: null, matchedAnswersBlob: null, chatHistory: [] });
    $("resultSection")?.classList.add("hidden");
    updateUserUI();
}

// รวมเคสหลายอุปกรณ์
function mergeCases(list, deleted) {
    const byId = new Map();
    list.forEach(c => {
        if (!c || !c.id || deleted.has(c.id)) return;
        const p = byId.get(c.id);
        if (!p || (c.updatedAtMs || c.createdAtMs || 0) > (p.updatedAtMs || p.createdAtMs || 0)) byId.set(c.id, c);
    });
    const ids = [...byId.keys()];
    const merged = deduplicateCasesByPatient([...byId.values()], deleted);
    const kept = new Set(merged.map(c => c.id));
    ids.forEach(id => { if (!kept.has(id)) deleted.add(id); });
    merged.forEach(c => {
        const seen = new Set();
        c.historyRevisions = (c.historyRevisions || [])
            .filter(r => { const k = `${r.updatedAtMs}_${r.planType}`; if (seen.has(k)) return false; seen.add(k); return true; })
            .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0)).slice(0, 30);
    });
    return merged;
}

let chain = Promise.resolve();
window.syncCasesAcrossDevices = function () {
    if (!loggedIn()) { updateUserUI(); return Promise.resolve(); }
    const p = chain.then(async () => {
        try {
            const del = new Set(JSON.parse(localStorage.getItem("lp_deleted_case_ids") || "[]"));
            const d = await api("sync", { cases: appState.caseLogs, deletedIds: [...del].slice(-500) });
            appState.currentUser = d.user;
            appState.caseLogs = mergeCases(d.cases || [], del);
            localStorage.setItem("lp_deleted_case_ids", JSON.stringify([...del].slice(-500)));
            if (d.geminiKeys) {
                localStorage.setItem("lp_gemini_api_keys", d.geminiKeys);
                if ($("customApiKeyInput")) $("customApiKeyInput").value = d.geminiKeys;
            }
            localStorage.removeItem("lp_case_logs");
        } catch (e) {
            if (loggedIn()) showMessage(`ซิงค์กับเซิร์ฟเวอร์ไม่สำเร็จ: ${escapeHtml(e.message)}`, "error");
        }
        updateUserUI();
    });
    chain = p.catch(() => {});
    return p;
};
window.pushAllStateToGoogleDrive = () => Promise.resolve();
window.syncAllStateFromGoogleDrive = () => Promise.resolve();

// ไม่ส่งไฟล์ผ่านพร็อกซีสาธารณะ
window.fetchWithCorsFallback = async (url, asBlob = false) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return asBlob ? r.blob() : r.text();
};

window.isCurrentUserAdmin = isAdmin;
window.getVisibleCasesForCurrentUser = () => appState.caseLogs;

window.updateUserUI = function () {
    const u = appState.currentUser;
    $("savedCasesCountBadge").textContent = appState.caseLogs.length;
    $("heroAuthActionBar")?.classList.toggle("hidden", Boolean(u));
    $("authSignedInView")?.classList.toggle("hidden", !u);
    $("authSignedOutView")?.classList.toggle("hidden", Boolean(u));
    $("adminCreateUserPanel")?.classList.toggle("hidden", !isAdmin());
    $("adminClearAllHistoryBtn")?.classList.toggle("hidden", !isAdmin());
    if (u) {
        $("userAuthLabel").textContent = isAdmin() ? `👑 แอดมิน (${u.displayName})` : `👩‍⚕️ ${u.displayName}`;
        $("drawerUserLabel").textContent = `${u.displayName} (${u.ward ? `วอร์ด${u.ward}` : "ออนไลน์"})`;
        $("authModalTitle").textContent = "โปรไฟล์ผู้ใช้งาน";
        $("profileDisplayName").textContent = `${u.displayName} (@${u.username})`;
        $("profileDisplayWard").textContent = `🏥 วอร์ด: ${u.ward || "ไม่ได้ระบุวอร์ด"}`;
        if (document.activeElement !== $("updateWardInput")) $("updateWardInput").value = u.ward || "";
        $("historyUserSubtitle").textContent = isAdmin()
            ? `👑 แอดมิน: เห็นเคสทั้งหมด ${appState.caseLogs.length} เคสของทุกคน • เก็บใน Google Drive ของเซิร์ฟเวอร์`
            : `คลังเคสของ ${u.displayName} • เก็บบนเซิร์ฟเวอร์ ซิงค์ทุกอุปกรณ์ที่ล็อกอินบัญชีนี้`;
    } else {
        $("userAuthLabel").textContent = "🔑 เข้าสู่ระบบ";
        $("drawerUserLabel").textContent = "เข้าสู่ระบบ (รับรหัสจากแอดมิน)";
        $("authModalTitle").textContent = "เข้าสู่ระบบ";
        $("historyUserSubtitle").textContent = "เข้าสู่ระบบด้วยบัญชีจากแอดมินเพื่อบันทึกและซิงค์เคส";
    }
    const ref = $("referenceCaseSelect");
    if (ref) {
        const prev = ref.value;
        ref.innerHTML = `<option value="">-- ไม่ใช้ฐานข้อมูลเคสเดิม --</option>` +
            appState.caseLogs.map(c => `<option value="${escapeHtml(c.id)}">[${escapeHtml(c.planType)}] ${escapeHtml(c.patientName)} (${escapeHtml(c.dateStr)})</option>`).join("");
        if (prev) ref.value = prev;
    }
};

window.openAuthModalWithMode = () => { updateUserUI(); openModalById("authModal"); if (isAdmin()) renderUsers(); };
window.openCaseHistoryModal = async () => {
    openModalById("historyModal"); renderCaseHistoryModal();
    await window.syncCasesAcrossDevices(); renderCaseHistoryModal();
};
window.adminClearAllCasesConfirm = async () => {
    if (!isAdmin() || !confirm("ลบเคสของทุกคนในระบบ? ย้อนกลับไม่ได้")) return;
    try {
        await api("clearAll");
        const del = new Set(JSON.parse(localStorage.getItem("lp_deleted_case_ids") || "[]"));
        appState.caseLogs.forEach(c => del.add(c.id));
        localStorage.setItem("lp_deleted_case_ids", JSON.stringify([...del].slice(-500)));
        appState.caseLogs = []; updateUserUI(); renderCaseHistoryModal();
        showMessage("ล้างเคสทั้งหมดแล้ว", "success");
    } catch (e) { showMessage(escapeHtml(e.message), "error"); }
};

// ===== UI ล็อกอิน + แผงแอดมิน =====
$("authModal").innerHTML = `
<div class="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
  <div class="flex items-center justify-between">
    <h3 id="authModalTitle" class="text-lg font-bold text-[#1D1D1F]">เข้าสู่ระบบ</h3>
    <button type="button" id="closeAuthModalBtn" class="p-1.5 rounded-full hover:bg-black/5 text-[#86868B]">✕</button>
  </div>
  <div id="authSignedOutView" class="space-y-3">
    <p class="text-xs text-[#86868B]">ใช้ Username และรหัสผ่านที่ได้รับจากแอดมินเท่านั้น (ยังไม่มีบัญชี → ทักแอดมินพร้อมชื่อ-นามสกุล, Username ที่ต้องการ, วอร์ด)</p>
    <input type="text" id="authUsernameInput" autocomplete="username" autocapitalize="none" placeholder="Username" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:border-[#0071E3] focus:outline-none text-sm">
    <input type="password" id="authPasswordInput" autocomplete="current-password" placeholder="รหัสผ่าน" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-transparent focus:border-[#0071E3] focus:outline-none text-sm">
    <button type="button" id="submitAuthBtn" class="apple-btn-primary w-full py-2.5 text-sm font-semibold">🔑 เข้าสู่ระบบ</button>
  </div>
  <div id="authSignedInView" class="hidden space-y-3 p-4 rounded-2xl bg-[#F5F9FF] border border-[#0071E3]/15">
    <div>
      <p id="profileDisplayName" class="text-base font-bold text-[#1D1D1F] break-all">-</p>
      <p id="profileDisplayWard" class="text-xs text-[#0071E3] font-medium mt-0.5">-</p>
    </div>
    <div class="flex gap-2">
      <input type="text" id="updateWardInput" placeholder="วอร์ดปัจจุบัน" class="flex-1 px-3 py-2 rounded-xl bg-white border border-black/10 text-xs focus:outline-none">
      <button type="button" id="saveUpdatedWardBtn" class="px-3.5 py-2 rounded-xl bg-[#0071E3] text-white text-xs font-semibold">บันทึก</button>
    </div>
    <div id="adminCreateUserPanel" class="hidden pt-3 border-t border-black/10 space-y-2">
      <p class="text-xs font-bold text-[#B25E00]">👑 แอดมิน: สร้างบัญชีผู้ใช้</p>
      <div class="grid grid-cols-2 gap-2">
        <input type="text" id="adminNewUsername" autocapitalize="none" placeholder="Username" class="px-3 py-2 rounded-xl bg-white border border-black/10 text-xs">
        <input type="text" id="adminNewPassword" placeholder="รหัสผ่าน (≥6 ตัว)" class="px-3 py-2 rounded-xl bg-white border border-black/10 text-xs">
        <input type="text" id="adminNewDisplayName" placeholder="ชื่อแสดง" class="px-3 py-2 rounded-xl bg-white border border-black/10 text-xs">
        <input type="text" id="adminNewWard" placeholder="วอร์ด" class="px-3 py-2 rounded-xl bg-white border border-black/10 text-xs">
      </div>
      <button type="button" id="adminCreateAccountBtn" class="w-full py-2 rounded-xl bg-[#1D1D1F] text-white text-xs font-semibold">➕ สร้างบัญชี</button>
      <div id="adminUserList" class="space-y-1.5 text-xs"></div>
      <button type="button" id="adminModalClearBtn" class="w-full py-2 rounded-xl bg-[#FFEBEB] text-[#D70015] text-xs font-semibold">🗑️ ล้างเคสทั้งหมดในระบบ</button>
    </div>
    <div class="pt-2 flex justify-end">
      <button type="button" id="logoutUserBtn" class="px-4 py-2 rounded-full text-xs font-semibold bg-[#FFEBEB] text-[#D70015]">ออกจากระบบ</button>
    </div>
  </div>
</div>`;

async function renderUsers() {
    try {
        const d = await api("listUsers");
        $("adminUserList").innerHTML = d.users.map(u => `
          <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-white border border-black/5">
            <span class="truncate">${escapeHtml(u.displayName)} <span class="text-[#86868B]">@${escapeHtml(u.username)}${u.ward ? " • " + escapeHtml(u.ward) : ""}</span></span>
            <span class="shrink-0 flex gap-1">
              <button type="button" data-act="reset" data-u="${escapeHtml(u.username)}" class="px-2 py-1 rounded-lg bg-[#E8F2FF] text-[#0071E3]">รีเซ็ตรหัส</button>
              ${u.username === appState.currentUser.username ? "" : `<button type="button" data-act="del" data-u="${escapeHtml(u.username)}" class="px-2 py-1 rounded-lg bg-[#FFEBEB] text-[#D70015]">ลบ</button>`}
            </span>
          </div>`).join("");
    } catch (e) { showMessage(escapeHtml(e.message), "error"); }
}

$("adminUserList").addEventListener("click", async e => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const username = b.dataset.u;
    try {
        if (b.dataset.act === "reset") {
            const pw = prompt(`รหัสผ่านใหม่ของ @${username} (อย่างน้อย 6 ตัว):`);
            if (!pw) return;
            await api("resetPassword", { username, password: pw });
            showMessage(`รีเซ็ตรหัสผ่านของ @${escapeHtml(username)} แล้ว`, "success");
        } else if (confirm(`ลบบัญชี @${username}?`)) {
            await api("deleteUser", { username });
            renderUsers();
        }
    } catch (err) { showMessage(escapeHtml(err.message), "error"); }
});

$("closeAuthModalBtn").onclick = () => closeModalById("authModal");
$("authPasswordInput").addEventListener("keydown", e => { if (e.key === "Enter") $("submitAuthBtn").click(); });
$("logoutUserBtn").onclick = () => { clearSession(); closeModalById("authModal"); showMessage("ออกจากระบบแล้ว ข้อมูลในเครื่องถูกล้างแล้ว (เคสยังอยู่บนเซิร์ฟเวอร์)", "info"); };
$("adminModalClearBtn").onclick = () => window.adminClearAllCasesConfirm();

$("submitAuthBtn").onclick = async () => {
    const username = $("authUsernameInput").value.trim(), password = $("authPasswordInput").value;
    if (!username || !password) return showMessage("กรุณากรอก Username และรหัสผ่านครับ", "error");
    const btn = $("submitAuthBtn"); btn.disabled = true; btn.textContent = "⏳ กำลังตรวจสอบ...";
    try {
        const d = await api("login", { username, password });
        localStorage.setItem("lp_srv_token", d.token);
        appState.currentUser = d.user;
        $("authPasswordInput").value = "";
        updateUserUI();
        await window.syncCasesAcrossDevices();
        if (isAdmin()) { renderUsers(); } else { closeModalById("authModal"); }
        showMessage(`เข้าสู่ระบบสำเร็จ ยินดีต้อนรับ ${escapeHtml(d.user.displayName)}`, "success");
    } catch (e) { showMessage(escapeHtml(e.message), "error"); }
    finally { btn.disabled = false; btn.textContent = "🔑 เข้าสู่ระบบ"; }
};

$("saveUpdatedWardBtn").onclick = async () => {
    const ward = $("updateWardInput").value.trim();
    if (!ward || !loggedIn()) return showMessage("กรุณากรอกชื่อวอร์ดครับ", "error");
    try { appState.currentUser = (await api("setWard", { ward })).user; updateUserUI(); showMessage(`อัปเดตเป็น "วอร์ด${escapeHtml(ward)}" แล้ว`, "success"); }
    catch (e) { showMessage(escapeHtml(e.message), "error"); }
};

$("adminCreateAccountBtn").onclick = async () => {
    const g = id => $(id).value.trim();
    try {
        await api("createUser", { username: g("adminNewUsername"), password: g("adminNewPassword"), displayName: g("adminNewDisplayName"), ward: g("adminNewWard") });
        showMessage(`สร้างบัญชี @${escapeHtml(g("adminNewUsername"))} แล้ว ส่ง Username + รหัสผ่านให้ผู้ใช้ทางแชทส่วนตัว`, "success");
        ["adminNewUsername", "adminNewPassword", "adminNewDisplayName", "adminNewWard"].forEach(id => $(id).value = "");
        renderUsers();
    } catch (e) { showMessage(escapeHtml(e.message), "error"); }
};

// แอดมินเก็บ Gemini API Key ไว้ที่เซิร์ฟเวอร์ ผู้ใช้คนอื่นจะได้รับอัตโนมัติหลังล็อกอิน
$("saveSettingsBtn")?.addEventListener("click", () => {
    if (isAdmin()) setTimeout(() => api("setSettings", { geminiKeys: localStorage.getItem("lp_gemini_api_keys") || "" }).catch(() => {}), 300);
});

// กลับเข้าเซสชันอัตโนมัติ
(async () => {
    updateUserUI();
    if (!localStorage.getItem("lp_srv_token")) return;
    try { appState.currentUser = (await api("me")).user; await window.syncCasesAcrossDevices(); }
    catch (e) { console.warn(e); }
    updateUserUI();
})();
})();
