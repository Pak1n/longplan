/* ============================================================================
   Med Plan Studio — Daily Mood Check-in (New File, Midnight Reset, Admin View)
   ============================================================================ */
(function () {
    const MOOD_LOCAL_KEY = "lp_daily_mood_entries_v1";
    const MOOD_CLOUD_LIST_KEY = "lp_cloud_mood_logs_v1";

    const MOOD_OPTIONS = [
        { id: "neutral", label: "เฉยๆ", emoji: "😐" },
        { id: "happy", label: "มีความสุข", emoji: "😊" },
        { id: "tired", label: "เหนื่อย", emoji: "😫" },
        { id: "hungry", label: "หิว", emoji: "🤤" },
        { id: "bored", label: "เบื่อ", emoji: "😑" }
    ];

    function getLocalDayKey(dateObj = new Date()) {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, "0");
        const d = String(dateObj.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function getMsUntilNextMidnight() {
        const now = new Date();
        const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 50);
        return Math.max(500, nextMidnight.getTime() - now.getTime());
    }

    function getCurrentUserInfo() {
        try {
            const u = JSON.parse(localStorage.getItem("lp_current_user") || "null");
            if (u && typeof u === "object") {
                return {
                    name: u.name || u.displayName || u.username || u.email || u.verifiedGoogleEmail || "ผู้ใช้งาน",
                    email: (u.email || u.verifiedGoogleEmail || "").toLowerCase(),
                    role: u.role || "user"
                };
            }
        } catch (_) {}
        return { name: "ผู้ใช้งานทั่วไป", email: "", role: "user" };
    }

    function checkIsAdminNow() {
        try {
            if (typeof window.isCurrentUserAdmin === "function") {
                return Boolean(window.isCurrentUserAdmin());
            }
            const u = JSON.parse(localStorage.getItem("lp_current_user") || "null");
            const adminEmail = (localStorage.getItem("lp_admin_google_email") || "pxnnnnnnn@gmail.com")
                .trim()
                .toLowerCase();
            return Boolean(
                u &&
                u.role === "admin" &&
                u.verifiedGoogleEmail &&
                String(u.verifiedGoogleEmail).toLowerCase() === adminEmail
            );
        } catch (_) {
            return false;
        }
    }

    function readLocalMap() {
        try {
            const raw = JSON.parse(localStorage.getItem(MOOD_LOCAL_KEY) || "{}");
            return raw && typeof raw === "object" ? raw : {};
        } catch (_) {
            return {};
        }
    }

    function writeLocalMap(map) {
        try {
            localStorage.setItem(MOOD_LOCAL_KEY, JSON.stringify(map));
        } catch (_) {}
    }

    function readCloudLogsCache() {
        try {
            const raw = JSON.parse(localStorage.getItem(MOOD_CLOUD_LIST_KEY) || "[]");
            return Array.isArray(raw) ? raw : [];
        } catch (_) {
            return [];
        }
    }

    function writeCloudLogsCache(logs) {
        try {
            localStorage.setItem(MOOD_CLOUD_LIST_KEY, JSON.stringify(logs.slice(-500)));
        } catch (_) {}
    }

    function getUserIdentityKey(userInfo) {
        return userInfo.email || userInfo.name || "guest";
    }

    function hasSubmittedToday() {
        const dayKey = getLocalDayKey();
        const user = getCurrentUserInfo();
        const idKey = getUserIdentityKey(user);
        const map = readLocalMap();
        return Boolean(map[dayKey] && map[dayKey][idKey]);
    }

    function saveMoodForToday(moodOption) {
        const dayKey = getLocalDayKey();
        const user = getCurrentUserInfo();
        const idKey = getUserIdentityKey(user);
        const map = readLocalMap();

        if (!map[dayKey] || typeof map[dayKey] !== "object") {
            map[dayKey] = {};
        }

        const record = {
            dayKey,
            userKey: idKey,
            userName: user.name,
            userEmail: user.email,
            moodId: moodOption.id,
            moodLabel: moodOption.label,
            moodEmoji: moodOption.emoji,
            updatedAt: new Date().toISOString()
        };

        map[dayKey][idKey] = record;
        writeLocalMap(map);

        const logs = readCloudLogsCache();
        const filtered = logs.filter(
            (item) => !(item && item.dayKey === dayKey && item.userKey === idKey)
        );
        filtered.push(record);
        writeCloudLogsCache(filtered);

        pushMoodToCloud(record);
        refreshMoodUi();
    }

    async function pushMoodToCloud(record) {
        const appsScriptUrl =
            window.appState?.driveAppsScriptUrl ||
            localStorage.getItem("lp_drive_apps_script_url") ||
            "";
        if (!appsScriptUrl) return;

        try {
            await fetch(appsScriptUrl, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({
                    action: "setUserMood",
                    moodEntry: record,
                    dayKey: record.dayKey,
                    updatedAt: Date.now()
                })
            });
        } catch (_) {}
    }

    async function pullMoodLogsFromCloud() {
        if (!checkIsAdminNow()) return;

        const appsScriptUrl =
            window.appState?.driveAppsScriptUrl ||
            localStorage.getItem("lp_drive_apps_script_url") ||
            "";
        if (!appsScriptUrl) return;

        try {
            const sep = appsScriptUrl.includes("?") ? "&" : "?";
            const res = await fetch(`${appsScriptUrl}${sep}_mood_t=${Date.now()}`, {
                cache: "no-store"
            });
            if (!res.ok) return;
            const raw = await res.text();
            let parsed = raw && raw.trim() && raw.trim() !== "null" ? JSON.parse(raw) : null;
            if (typeof parsed === "string") parsed = JSON.parse(parsed);

            const incomingList = Array.isArray(parsed?.moodLogs)
                ? parsed.moodLogs
                : Array.isArray(parsed?.data?.moodLogs)
                ? parsed.data.moodLogs
                : [];

            if (incomingList.length > 0) {
                const merged = readCloudLogsCache();
                incomingList.forEach((item) => {
                    if (!item || !item.dayKey) return;
                    const uKey = item.userKey || item.userEmail || item.userName || "unknown";
                    const idx = merged.findIndex(
                        (x) => x.dayKey === item.dayKey && (x.userKey || x.userEmail || x.userName) === uKey
                    );
                    const normalized = { ...item, userKey: uKey };
                    if (idx >= 0) merged[idx] = normalized;
                    else merged.push(normalized);
                });
                writeCloudLogsCache(merged);
                renderAdminMoodModalIfOpen();
            }
        } catch (_) {}
    }

    function getTodayLogsForAdmin() {
        const dayKey = getLocalDayKey();
        const combined = new Map();

        readCloudLogsCache().forEach((item) => {
            if (item && item.dayKey === dayKey) {
                const key = item.userKey || item.userEmail || item.userName || Math.random().toString(36);
                combined.set(key, item);
            }
        });

        const localDay = readLocalMap()[dayKey] || {};
        Object.entries(localDay).forEach(([key, item]) => {
            if (item) combined.set(key, item);
        });

        return Array.from(combined.values());
    }

    function renderAdminMoodModalIfOpen() {
        const modal = document.getElementById("lpAdminMoodModal");
        if (!modal || modal.classList.contains("hidden")) return;

        const isAdmin = checkIsAdminNow();
        if (!isAdmin) {
            modal.classList.add("hidden");
            return;
        }

        const dayKey = getLocalDayKey();
        const logs = getTodayLogsForAdmin();
        const listEl = document.getElementById("lpAdminMoodList");
        const dateEl = document.getElementById("lpAdminMoodDate");

        if (dateEl) dateEl.textContent = `วันที่ ${dayKey}`;
        if (!listEl) return;

        if (logs.length === 0) {
            listEl.innerHTML = `<div style="padding:1rem;text-align:center;font-size:0.8rem;opacity:0.7;">ยังไม่มีข้อมูลความรู้สึกของวันนี้บนระบบ</div>`;
            return;
        }

        listEl.innerHTML = logs
            .map((entry) => {
                const timeText = entry.updatedAt
                    ? new Date(entry.updatedAt).toLocaleTimeString("th-TH", {
                          hour: "2-digit",
                          minute: "2-digit"
                      })
                    : "";
                return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;padding:0.65rem 0.8rem;border-radius:12px;background:rgba(128,128,128,0.08);font-size:0.8rem;">
                    <div style="min-width:0;">
                        <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(entry.userName || "ผู้ใช้งาน")}</div>
                        ${entry.userEmail ? `<div style="font-size:0.7rem;opacity:0.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(entry.userEmail)}</div>` : ""}
                    </div>
                    <div style="display:inline-flex;align-items:center;gap:0.4rem;flex-shrink:0;font-weight:700;">
                        <span style="font-size:1.15rem;">${entry.moodEmoji || "🙂"}</span>
                        <span>${escapeHtml(entry.moodLabel || entry.moodId || "")}</span>
                        ${timeText ? `<span style="font-size:0.68rem;opacity:0.65;font-weight:500;">${timeText}</span>` : ""}
                    </div>
                </div>`;
            })
            .join("");
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function buildMoodWidget() {
        if (document.getElementById("lpMoodCheckinRoot")) return;

        const root = document.createElement("div");
        root.id = "lpMoodCheckinRoot";
        root.style.cssText = "position:fixed;bottom:16px;right:16px;z-index:45;font-family:inherit;";

        const buttonsHtml = MOOD_OPTIONS.map(
            (m) => `
            <button type="button" data-mood-id="${m.id}" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 6px;border-radius:12px;border:1px solid rgba(0,0,0,0.08);background:rgba(128,128,128,0.06);color:inherit;cursor:pointer;font-size:0.72rem;font-weight:600;transition:transform 0.15s ease;">
                <span style="font-size:1.35rem;line-height:1;">${m.emoji}</span>
                <span>${m.label}</span>
            </button>`
        ).join("");

        root.innerHTML = `
            <div id="lpMoodPickerCard" class="hidden" style="position:absolute;bottom:58px;right:0;width:272px;padding:12px;border-radius:18px;background:rgba(255,255,255,0.98);color:#1D1D1F;border:1px solid rgba(0,0,0,0.12);box-shadow:0 16px 34px rgba(0,0,0,0.18);backdrop-filter:blur(14px);">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                    <span style="font-size:0.8rem;font-weight:700;">วันนี้คุณรู้สึกยังไง</span>
                    <button type="button" id="lpMoodCloseBtn" aria-label="ปิด" style="border:0;background:transparent;color:inherit;font-size:1rem;line-height:1;cursor:pointer;padding:2px 6px;opacity:0.7;">✕</button>
                </div>
                <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;">
                    ${buttonsHtml}
                </div>
            </div>

            <button type="button" id="lpMoodRoundBtn" aria-label="วันนี้คุณรู้สึกยังไง" title="วันนี้คุณรู้สึกยังไง" style="width:46px;height:46px;border-radius:9999px;border:1px solid rgba(0,0,0,0.12);background:rgba(255,255,255,0.96);color:#1D1D1F;box-shadow:0 10px 24px rgba(0,0,0,0.16);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;font-size:1.3rem;cursor:pointer;transition:transform 0.18s ease;">
                💭
            </button>
        `;

        document.body.appendChild(root);

        const roundBtn = document.getElementById("lpMoodRoundBtn");
        const pickerCard = document.getElementById("lpMoodPickerCard");
        const closeBtn = document.getElementById("lpMoodCloseBtn");

        roundBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (hasSubmittedToday()) {
                roundBtn.style.display = "none";
                pickerCard?.classList.add("hidden");
                return;
            }
            pickerCard?.classList.toggle("hidden");
        });

        closeBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            pickerCard?.classList.add("hidden");
        });

        pickerCard?.querySelectorAll("button[data-mood-id]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const id = btn.getAttribute("data-mood-id");
                const found = MOOD_OPTIONS.find((m) => m.id === id);
                if (!found) return;
                saveMoodForToday(found);
                pickerCard.classList.add("hidden");
            });
        });

        document.addEventListener("click", (e) => {
            if (!root.contains(e.target)) {
                pickerCard?.classList.add("hidden");
            }
        });
    }

    function buildAdminMoodViewer() {
        if (!document.getElementById("lpAdminMoodModal")) {
            const modal = document.createElement("div");
            modal.id = "lpAdminMoodModal";
            modal.className = "hidden";
            modal.style.cssText =
                "position:fixed;inset:0;z-index:70;background:rgba(0,0,0,0.45);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;";

            modal.innerHTML = `
                <div style="width:100%;max-width:420px;max-height:80vh;overflow:hidden;display:flex;flex-direction:column;border-radius:20px;background:#FFFFFF;color:#1D1D1F;box-shadow:0 24px 48px rgba(0,0,0,0.28);">
                    <div style="padding:14px 18px;border-bottom:1px solid rgba(0,0,0,0.08);display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <div>
                            <div style="font-size:0.95rem;font-weight:800;">สรุปความรู้สึกวันนี้ (เฉพาะแอดมิน)</div>
                            <div id="lpAdminMoodDate" style="font-size:0.72rem;opacity:0.7;"></div>
                        </div>
                        <button type="button" id="lpAdminMoodCloseBtn" style="border:0;background:rgba(0,0,0,0.06);color:inherit;border-radius:9999px;width:28px;height:28px;cursor:pointer;font-weight:700;">✕</button>
                    </div>
                    <div id="lpAdminMoodList" style="padding:12px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;"></div>
                </div>
            `;

            document.body.appendChild(modal);

            modal.addEventListener("click", (e) => {
                if (e.target === modal) modal.classList.add("hidden");
            });
            document.getElementById("lpAdminMoodCloseBtn")?.addEventListener("click", () => {
                modal.classList.add("hidden");
            });
        }

        const isAdmin = checkIsAdminNow();
        let triggerBtn = document.getElementById("lpAdminMoodViewBtn");

        if (isAdmin && !triggerBtn) {
            triggerBtn = document.createElement("button");
            triggerBtn.type = "button";
            triggerBtn.id = "lpAdminMoodViewBtn";
            triggerBtn.textContent = "ดูความรู้สึกวันนี้";
            triggerBtn.style.cssText =
                "position:fixed;bottom:70px;left:16px;z-index:42;padding:6px 12px;border-radius:9999px;border:1px solid rgba(0,0,0,0.12);background:rgba(255,255,255,0.96);color:#1D1D1F;font-size:0.72rem;font-weight:700;box-shadow:0 8px 20px rgba(0,0,0,0.12);cursor:pointer;";

            triggerBtn.addEventListener("click", () => {
                if (!checkIsAdminNow()) return;
                const modal = document.getElementById("lpAdminMoodModal");
                if (!modal) return;
                modal.classList.remove("hidden");
                renderAdminMoodModalIfOpen();
                pullMoodLogsFromCloud();
            });

            document.body.appendChild(triggerBtn);
        } else if (!isAdmin && triggerBtn) {
            triggerBtn.remove();
            document.getElementById("lpAdminMoodModal")?.classList.add("hidden");
        }
    }

    function applyDarkModeSync() {
        const isDark = document.documentElement.classList.contains("dark");
        const roundBtn = document.getElementById("lpMoodRoundBtn");
        const pickerCard = document.getElementById("lpMoodPickerCard");
        const adminBtn = document.getElementById("lpAdminMoodViewBtn");
        const modalCard = document.querySelector("#lpAdminMoodModal > div");

        if (roundBtn) {
            roundBtn.style.background = isDark ? "rgba(28,28,30,0.96)" : "rgba(255,255,255,0.96)";
            roundBtn.style.color = isDark ? "#F5F5F7" : "#1D1D1F";
        }
        if (pickerCard) {
            pickerCard.style.background = isDark ? "rgba(28,28,30,0.98)" : "rgba(255,255,255,0.98)";
            pickerCard.style.color = isDark ? "#F5F5F7" : "#1D1D1F";
        }
        if (adminBtn) {
            adminBtn.style.background = isDark ? "rgba(28,28,30,0.96)" : "rgba(255,255,255,0.96)";
            adminBtn.style.color = isDark ? "#F5F5F7" : "#1D1D1F";
        }
        if (modalCard) {
            modalCard.style.background = isDark ? "#1C1C1E" : "#FFFFFF";
            modalCard.style.color = isDark ? "#F5F5F7" : "#1D1D1F";
        }
    }

    function refreshMoodUi() {
        const roundBtn = document.getElementById("lpMoodRoundBtn");
        const pickerCard = document.getElementById("lpMoodPickerCard");
        const submittedToday = hasSubmittedToday();

        if (roundBtn) {
            roundBtn.style.display = submittedToday ? "none" : "flex";
        }
        if (submittedToday && pickerCard) {
            pickerCard.classList.add("hidden");
        }

        buildAdminMoodViewer();
        applyDarkModeSync();
        renderAdminMoodModalIfOpen();
    }

    let midnightTimeoutId = null;
    let lastObservedDayKey = getLocalDayKey();

    function scheduleMidnightRefresh() {
        if (midnightTimeoutId) {
            clearTimeout(midnightTimeoutId);
            midnightTimeoutId = null;
        }

        midnightTimeoutId = setTimeout(() => {
            lastObservedDayKey = getLocalDayKey();
            refreshMoodUi();
            scheduleMidnightRefresh();
        }, getMsUntilNextMidnight());
    }

    function checkDayRollover() {
        const currentKey = getLocalDayKey();
        if (currentKey !== lastObservedDayKey) {
            lastObservedDayKey = currentKey;
            refreshMoodUi();
            scheduleMidnightRefresh();
        }
    }

    function initMoodFeature() {
        buildMoodWidget();
        refreshMoodUi();
        scheduleMidnightRefresh();
        pullMoodLogsFromCloud();

        setInterval(checkDayRollover, 60000);

        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
                checkDayRollover();
                refreshMoodUi();
                pullMoodLogsFromCloud();
            }
        });

        window.addEventListener("pageshow", () => {
            checkDayRollover();
            refreshMoodUi();
            pullMoodLogsFromCloud();
        });

        window.addEventListener("storage", () => {
            refreshMoodUi();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initMoodFeature);
    } else {
        initMoodFeature();
    }
})();
