/* ============================================================================
   Med Plan Studio — Festival Themes Controller (3D Perched Badges, No Fall)
   ============================================================================ */
(function () {
    const STORAGE_KEY = "lp_festival_theme_v1";

    const MINI_SANTA_3D_SVG = `
    <svg width="26" height="26" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="miniSantaRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#FF4D5A"/>
                <stop offset="100%" stop-color="#A61420"/>
            </linearGradient>
        </defs>
        <circle cx="18" cy="18" r="10" fill="#FFEDD5"/>
        <path d="M9 15 C10 6 25 5 28 14 Z" fill="url(#miniSantaRed)"/>
        <rect x="8.5" y="13.5" width="19" height="4.5" rx="2.2" fill="#FFFFFF"/>
        <circle cx="29" cy="13.5" r="2.8" fill="#FFFFFF"/>
        <circle cx="15" cy="17.5" r="1.2" fill="#1F2937"/>
        <circle cx="21" cy="17.5" r="1.2" fill="#1F2937"/>
        <circle cx="18" cy="20" r="1.8" fill="#EF4444"/>
        <path d="M11 22 C13 27 23 27 25 22 C22 29 14 29 11 22 Z" fill="#FFFFFF"/>
    </svg>`;

    const MINI_BELL_3D_SVG = `
    <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="miniBellGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#FEF08A"/>
                <stop offset="100%" stop-color="#B45309"/>
            </linearGradient>
        </defs>
        <path d="M16 5 C11 5 8 9 8 14.5 L6.5 20 H25.5 L24 14.5 C24 9 21 5 16 5 Z" fill="url(#miniBellGold)"/>
        <circle cx="16" cy="22.5" r="2.5" fill="#92400E"/>
        <circle cx="16" cy="5.5" r="2.2" fill="#E11D48"/>
    </svg>`;

    const FESTIVALS = {
        default: {
            id: "default",
            label: "ธีมปกติ",
            icon: "🩺",
            swatch: "#0071E3",
            lightBg: "#F5F5F7",
            darkBg: "#000000",
            btnBadge: "",
            cardBadge: ""
        },
        newyear: {
            id: "newyear",
            label: "ปีใหม่",
            icon: "✨",
            swatch: "#2563EB",
            lightBg: "#F3F6FC",
            darkBg: "#080D1A",
            btnBadge: `<span style="font-size:15px;">🎉</span>`,
            cardBadge: `<span style="font-size:15px;">🥂</span>`
        },
        christmas: {
            id: "christmas",
            label: "คริสต์มาส",
            icon: "🎄",
            swatch: "#C81E2B",
            lightBg: "#FFF7F8",
            darkBg: "#180608",
            btnBadge: MINI_SANTA_3D_SVG,
            cardBadge: MINI_BELL_3D_SVG
        },
        chinesenewyear: {
            id: "chinesenewyear",
            label: "ตรุษจีน",
            icon: "🏮",
            swatch: "#B91C1C",
            lightBg: "#FFF8F4",
            darkBg: "#190606",
            btnBadge: `<span style="font-size:15px;">🧧</span>`,
            cardBadge: `<span style="font-size:15px;">🏮</span>`
        },
        songkran: {
            id: "songkran",
            label: "สงกรานต์",
            icon: "💧",
            swatch: "#0284C7",
            lightBg: "#F1FAFF",
            darkBg: "#05141D",
            btnBadge: `<span style="font-size:15px;">💦</span>`,
            cardBadge: `<span style="font-size:15px;">🌸</span>`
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

    // ล้างเลเยอร์ของตกเก่าออกหากเคยมีอยู่
    function clearLegacyFallingLayer() {
        document.getElementById("festFallingLayer")?.remove();
        document.getElementById("festMascotBuddy")?.remove();
        document.getElementById("festChristmas3dBanner")?.remove();
    }

    // ติดลูกเล่น 3D/ไอคอนเกาะบนปุ่มหลักและมุมการ์ดแบบไม่บังข้อความ
    function renderPerchedAccents(theme) {
        clearLegacyFallingLayer();

        document.querySelectorAll(".fest-perched-badge").forEach((el) => el.remove());
        document.querySelectorAll(".fest-anchor-host").forEach((el) => el.classList.remove("fest-anchor-host"));

        if (!theme || theme.id === "default") return;

        // 1. เกาะบนปุ่มหลักสำคัญ (เช่น ปุ่มเริ่มวิเคราะห์, ปุ่มบันทึกเข้าคลัง)
        const primaryBtns = Array.from(document.querySelectorAll(".apple-btn-primary")).filter(
            (btn) => btn.offsetParent !== null && !btn.closest("#festThemeWidget")
        );

        if (primaryBtns.length > 0 && theme.btnBadge) {
            const mainActionBtn = primaryBtns[0];
            mainActionBtn.classList.add("fest-anchor-host");
            const badge = document.createElement("span");
            badge.className = "fest-perched-badge fest-perch-top-right";
            badge.setAttribute("aria-hidden", "true");
            badge.innerHTML = theme.btnBadge;
            mainActionBtn.appendChild(badge);
        }

        // 2. เกาะมุมบนซ้ายของการ์ดหลักที่มองเห็นอยู่ (ไม่เกิน 2 การ์ดเพื่อไม่ให้รก)
        const visibleCards = Array.from(document.querySelectorAll("main .apple-card")).filter(
            (card) => card.offsetParent !== null
        );

        if (theme.cardBadge) {
            visibleCards.slice(0, 2).forEach((card) => {
                card.classList.add("fest-anchor-host");
                const cornerBadge = document.createElement("span");
                cornerBadge.className = "fest-perched-badge fest-perch-top-left";
                cornerBadge.setAttribute("aria-hidden", "true");
                cornerBadge.innerHTML = theme.cardBadge;
                card.appendChild(cornerBadge);
            });
        }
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

        renderPerchedAccents(theme);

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
                setTimeout(() => {
                    syncAdminControlVisibility();
                    const saved = localStorage.getItem(STORAGE_KEY) || "default";
                    applyFestivalTheme(saved, false, false);
                }, 150);
                setTimeout(() => {
                    syncAdminControlVisibility();
                    const saved = localStorage.getItem(STORAGE_KEY) || "default";
                    applyFestivalTheme(saved, false, false);
                }, 850);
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
