/* ============================================================================
   Med Plan Studio — Festival Themes Controller (3D Christmas + Soft Snow)
   ============================================================================ */
(function () {
    const STORAGE_KEY = "lp_festival_theme_v1";

    const SANTA_3D_SVG = `
    <svg width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="santaRed3d" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#FF4D5A"/>
                <stop offset="100%" stop-color="#A61420"/>
            </linearGradient>
            <linearGradient id="gold3d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FDE047"/>
                <stop offset="100%" stop-color="#CA8A04"/>
            </linearGradient>
            <linearGradient id="treeGreen3d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#34D399"/>
                <stop offset="100%" stop-color="#065F46"/>
            </linearGradient>
        </defs>
        <polygon points="48,14 38,34 58,34" fill="url(#treeGreen3d)"/>
        <polygon points="48,24 36,44 60,44" fill="url(#treeGreen3d)"/>
        <circle cx="48" cy="11" r="3.5" fill="url(#gold3d)"/>
        <rect x="46" y="44" width="4" height="6" rx="1" fill="#78350F"/>
        <ellipse cx="25" cy="43" rx="14" ry="12" fill="url(#santaRed3d)"/>
        <circle cx="25" cy="27" r="9.5" fill="#FFEDD5"/>
        <path d="M15 24 C16 12 34 11 38 22 Z" fill="url(#santaRed3d)"/>
        <rect x="14" y="22" width="22" height="5" rx="2.5" fill="#FFFFFF"/>
        <circle cx="39" cy="22" r="3.5" fill="#FFFFFF"/>
        <circle cx="22" cy="26.5" r="1.4" fill="#1F2937"/>
        <circle cx="28" cy="26.5" r="1.4" fill="#1F2937"/>
        <circle cx="25" cy="29.5" r="2.2" fill="#EF4444"/>
        <path d="M16 31 C18 37 32 37 34 31 C31 39 19 39 16 31 Z" fill="#FFFFFF"/>
        <path d="M8 53 H42 C46 53 48 50 48 47" stroke="url(#gold3d)" stroke-width="3" stroke-linecap="round"/>
        <line x1="15" y1="53" x2="15" y2="57" stroke="url(#gold3d)" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="35" y1="53" x2="35" y2="57" stroke="url(#gold3d)" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;

    const BELL_3D_SVG = `
    <svg width="36" height="36" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="bellGoldGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#FEF08A"/>
                <stop offset="55%" stop-color="#FACC15"/>
                <stop offset="100%" stop-color="#B45309"/>
            </linearGradient>
        </defs>
        <path d="M20 7 C13.5 7 10 12 10 18.5 L8 25 H32 L30 18.5 C30 12 26.5 7 20 7 Z" fill="url(#bellGoldGrad)"/>
        <circle cx="20" cy="27.5" r="3" fill="#92400E"/>
        <path d="M12 11 C15 8 25 8 28 11" stroke="#E11D48" stroke-width="3" stroke-linecap="round"/>
    </svg>`;

    const FESTIVALS = {
        default: {
            id: "default",
            label: "ธีมปกติ",
            icon: "🩺",
            buddyHtml: "",
            falling: [],
            swatch: "#0071E3",
            lightBg: "#F5F5F7",
            darkBg: "#000000"
        },
        newyear: {
            id: "newyear",
            label: "ปีใหม่",
            icon: "❄️",
            buddyHtml: `<span style="font-size:1.85rem;">🥳</span>`,
            falling: ["❄️", "❅", "❄️", "✨"],
            swatch: "#EAB308",
            lightBg: "#F4F7FC",
            darkBg: "#080D1A"
        },
        christmas: {
            id: "christmas",
            label: "คริสต์มาส",
            icon: "🎄",
            buddyHtml: SANTA_3D_SVG,
            falling: ["❄️", "❅", "❄️", "❅"],
            swatch: "#C81E2B",
            lightBg: "#FFF8F8",
            darkBg: "#190608"
        },
        chinesenewyear: {
            id: "chinesenewyear",
            label: "ตรุษจีน",
            icon: "❄️",
            buddyHtml: `<span style="font-size:1.85rem;">🐉</span>`,
            falling: ["❄️", "❅", "🏮", "❄️"],
            swatch: "#C81E1E",
            lightBg: "#FFF6F2",
            darkBg: "#1A0505"
        },
        songkran: {
            id: "songkran",
            label: "สงกรานต์",
            icon: "💧",
            buddyHtml: `<span style="font-size:1.85rem;">💦</span>`,
            falling: ["💧", "❄️", "💧", "❅"],
            swatch: "#0284C7",
            lightBg: "#F0FAFF",
            darkBg: "#05151E"
        }
    };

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

    function syncAdminControlVisibility() {
        const widget = document.getElementById("festThemeWidget");
        const popover = document.getElementById("festThemePopover");
        if (!widget) return;

        const isAdmin = checkIsAdminNow();
        widget.classList.toggle("hidden", !isAdmin);
        if (!isAdmin && popover) {
            popover.classList.add("hidden");
        }
    }

    function ensureChristmasBanner(themeId) {
        const mainApp = document.getElementById("authenticatedMainApp");
        if (!mainApp) return;

        let banner = document.getElementById("festChristmas3dBanner");
        if (!banner) {
            banner = document.createElement("div");
            banner.id = "festChristmas3dBanner";
            banner.className = "fest-3d-banner";
            banner.innerHTML = `
                <div style="display:flex;align-items:center;gap:0.75rem;min-width:0;">
                    <div style="flex-shrink:0;">${BELL_3D_SVG}</div>
                    <div style="min-width:0;">
                        <p style="font-size:0.85rem;font-weight:700;line-height:1.25;">Merry Christmas & Happy Care</p>
                        <p style="font-size:0.72rem;opacity:0.9;line-height:1.3;">ธีมเทศกาลคริสต์มาสประจำวอร์ด • ดูแลผู้ป่วยอย่างอบอุ่นตลอดเทศกาล</p>
                    </div>
                </div>
                <div style="flex-shrink:0;display:none;" class="sm:block">${SANTA_3D_SVG}</div>
            `;
            mainApp.prepend(banner);
        }

        banner.style.display = themeId === "christmas" ? "flex" : "none";
    }

    function renderFestivalDecorations(theme) {
        ensureChristmasBanner(theme?.id || "default");

        let layer = document.getElementById("festFallingLayer");
        if (!layer) {
            layer = document.createElement("div");
            layer.id = "festFallingLayer";
            layer.className = "fest-falling-layer";
            layer.setAttribute("aria-hidden", "true");
            document.body.appendChild(layer);
        }

        let buddy = document.getElementById("festMascotBuddy");
        if (!buddy) {
            buddy = document.createElement("div");
            buddy.id = "festMascotBuddy";
            buddy.className = "fest-mascot-buddy";
            buddy.setAttribute("aria-hidden", "true");
            document.body.appendChild(buddy);
        }

        if (!theme || !Array.isArray(theme.falling) || theme.falling.length === 0) {
            layer.innerHTML = "";
            buddy.innerHTML = "";
            buddy.classList.add("hidden");
            return;
        }

        buddy.innerHTML = theme.buddyHtml || "";
        buddy.classList.toggle("hidden", !buddy.innerHTML);

        const isMobile = window.innerWidth < 640;
        const count = isMobile ? 7 : 12;
        let html = "";

        for (let i = 0; i < count; i++) {
            const glyph = theme.falling[i % theme.falling.length];
            const leftPct = Math.round(((i + 0.5) / count) * 100 + ((i % 2 === 0 ? -1 : 1) * 2));
            const durationSec = (9 + (i % 5) * 1.8).toFixed(1);
            const delaySec = -((i * 1.6) % 10).toFixed(1);
            const fontSizePx = 15 + (i % 3) * 3;
            const driftX = ((i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 8)) + "px";
            const spinDeg = ((i % 2 === 0 ? 1 : -1) * (90 + (i % 2) * 60)) + "deg";

            html += `<span class="fest-fall-item" style="left:${Math.max(4, Math.min(94, leftPct))}%;font-size:${fontSizePx}px;animation-duration:${durationSec}s;animation-delay:${delaySec}s;--fest-drift-x:${driftX};--fest-spin:${spinDeg};">${glyph}</span>`;
        }

        layer.innerHTML = html;
    }

    async function pushThemeToCloud(themeId) {
        try {
            if (window.appState?.driveAppsScriptUrl) {
                await fetch(window.appState.driveAppsScriptUrl, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        action: "setFestivalTheme",
                        festivalTheme: themeId,
                        updatedAt: Date.now()
                    })
                });
            }
        } catch (_) {}

        try {
            if (typeof window.pushAllStateToGoogleDrive === "function" && window.appState?.googleAccessToken) {
                await window.pushAllStateToGoogleDrive();
            }
        } catch (_) {}
    }

    async function pullThemeFromCloud() {
        try {
            if (window.appState?.driveAppsScriptUrl) {
                const res = await fetch(window.appState.driveAppsScriptUrl, { cache: "no-store" });
                if (res.ok) {
                    const raw = await res.text();
                    let parsed = raw && raw.trim() && raw.trim() !== "null" ? JSON.parse(raw) : null;
                    if (typeof parsed === "string") parsed = JSON.parse(parsed);
                    if (parsed && parsed.festivalTheme && FESTIVALS[parsed.festivalTheme]) {
                        applyFestivalTheme(parsed.festivalTheme, true, false);
                    }
                }
            }
        } catch (_) {}

        try {
            const driveFileId = localStorage.getItem("lp_server_drive_file_id");
            const driveKey =
                window.appState?.driveReadApiKey ||
                (localStorage.getItem("lp_gemini_api_keys") || "").split(",")[0]?.trim() ||
                "";
            if (driveFileId && driveKey) {
                const r = await fetch(
                    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}?alt=media&key=${encodeURIComponent(driveKey)}`,
                    { cache: "no-store" }
                );
                if (r.ok) {
                    const raw = await r.text();
                    let db = raw && raw.trim() && raw.trim() !== "null" ? JSON.parse(raw) : null;
                    if (typeof db === "string") db = JSON.parse(db);
                    if (db && db.festivalTheme && FESTIVALS[db.festivalTheme]) {
                        applyFestivalTheme(db.festivalTheme, true, false);
                    }
                }
            }
        } catch (_) {}
    }

    function applyFestivalTheme(themeId, persist = true, syncCloud = false) {
        const theme = FESTIVALS[themeId] ? FESTIVALS[themeId] : FESTIVALS.default;
        const htmlEl = document.documentElement;
        htmlEl.setAttribute("data-festival-theme", theme.id);

        const isDark = htmlEl.classList.contains("dark");
        htmlEl.style.setProperty("--apple-bg", isDark ? theme.darkBg : theme.lightBg);

        renderFestivalDecorations(theme);

        if (persist) {
            try {
                localStorage.setItem(STORAGE_KEY, theme.id);
            } catch (_) {}
        }

        updateWidgetUI(theme.id);
        syncAdminControlVisibility();

        if (syncCloud && checkIsAdminNow()) {
            pushThemeToCloud(theme.id);
        }
    }

    function updateWidgetUI(activeId) {
        const current = FESTIVALS[activeId] || FESTIVALS.default;
        const activeLabelEl = document.getElementById("festActiveLabel");
        const activeIconEl = document.getElementById("festActiveIcon");

        if (activeLabelEl) activeLabelEl.textContent = `ธีมแอดมิน: ${current.label}`;
        if (activeIconEl) activeIconEl.textContent = current.icon;

        document.querySelectorAll(".fest-theme-option").forEach((btn) => {
            const isMatch = btn.getAttribute("data-fest-id") === current.id;
            btn.classList.toggle("is-active", isMatch);
        });
    }

    function buildThemeWidget() {
        if (document.getElementById("festThemeWidget")) return;

        const wrap = document.createElement("div");
        wrap.id = "festThemeWidget";
        wrap.className = "fest-floating-widget hidden";

        const optionsHtml = Object.values(FESTIVALS)
            .map(
                (t) => `
                <button type="button" class="fest-theme-option" data-fest-id="${t.id}">
                    <span style="display:inline-flex;align-items:center;gap:0.5rem;">
                        <span style="font-size:0.95rem;line-height:1;">${t.icon}</span>
                        <span>${t.label}</span>
                    </span>
                    <span>›</span>
                </button>`
            )
            .join("");

        wrap.innerHTML = `
            <div id="festThemePopover" class="fest-menu-popover hidden">
                ${optionsHtml}
            </div>
            <button type="button" id="festThemeToggleBtn" class="fest-pill-btn" aria-label="ตั้งค่าธีมเทศกาล (เฉพาะแอดมิน)">
                <span id="festActiveIcon" style="font-size:0.95rem;line-height:1;">🩺</span>
                <span id="festActiveLabel">ธีมแอดมิน: ปกติ</span>
            </button>
        `;

        document.body.appendChild(wrap);

        const toggleBtn = document.getElementById("festThemeToggleBtn");
        const popover = document.getElementById("festThemePopover");

        toggleBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!checkIsAdminNow()) {
                popover?.classList.add("hidden");
                return;
            }
            popover?.classList.toggle("hidden");
        });

        popover?.querySelectorAll(".fest-theme-option").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (!checkIsAdminNow()) return;
                const chosen = btn.getAttribute("data-fest-id") || "default";
                applyFestivalTheme(chosen, true, true);
                popover?.classList.add("hidden");
            });
        });

        document.addEventListener("click", () => {
            popover?.classList.add("hidden");
        });

        ["userAuthBtn", "logoutUserBtn", "submitAuthBtn"].forEach((id) => {
            document.getElementById(id)?.addEventListener("click", () => {
                setTimeout(syncAdminControlVisibility, 120);
                setTimeout(syncAdminControlVisibility, 800);
            });
        });

        window.addEventListener("storage", (e) => {
            if (e.key === "lp_current_user") {
                syncAdminControlVisibility();
            }
            if (e.key === STORAGE_KEY && e.newValue) {
                applyFestivalTheme(e.newValue, false, false);
            }
        });

        const themeBtn = document.getElementById("themeToggleBtn");
        themeBtn?.addEventListener("click", () => {
            setTimeout(() => {
                const saved = localStorage.getItem(STORAGE_KEY) || "default";
                applyFestivalTheme(saved, false, false);
            }, 0);
        });
    }

    function init() {
        buildThemeWidget();
        let savedTheme = "default";
        try {
            savedTheme = localStorage.getItem(STORAGE_KEY) || "default";
        } catch (_) {}
        applyFestivalTheme(savedTheme, false, false);
        pullThemeFromCloud();
    }

    window.MedPlanFestivalThemes = {
        setTheme: (id) => {
            if (!checkIsAdminNow()) return false;
            applyFestivalTheme(id, true, true);
            return true;
        },
        setThemeFromCloud: (id) => {
            if (!id || !FESTIVALS[id]) return false;
            applyFestivalTheme(id, true, false);
            return true;
        },
        getThemes: () => Object.keys(FESTIVALS),
        refreshVisibility: syncAdminControlVisibility
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
