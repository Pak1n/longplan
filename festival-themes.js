/* ============================================================================
   Med Plan Studio — Festival Themes Controller (3D Hero + Festive Bakery SVG)
   ============================================================================ */
(function () {
    const STORAGE_KEY = "lp_festival_theme_v1";

    const SANTA_HERO_3D_SVG = `
    <svg width="118" height="118" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 12px 20px rgba(0,0,0,0.28));">
        <defs>
            <radialGradient id="s3dFace" cx="45%" cy="38%" r="60%">
                <stop offset="0%" stop-color="#FFE6CE"/>
                <stop offset="100%" stop-color="#F2B88C"/>
            </radialGradient>
            <linearGradient id="s3dRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#FF4B5C"/>
                <stop offset="55%" stop-color="#C81E2B"/>
                <stop offset="100%" stop-color="#7E0E17"/>
            </linearGradient>
            <radialGradient id="s3dBeard" cx="50%" cy="30%" r="65%">
                <stop offset="0%" stop-color="#FFFFFF"/>
                <stop offset="80%" stop-color="#F3F4F6"/>
                <stop offset="100%" stop-color="#D1D5DB"/>
            </radialGradient>
            <linearGradient id="s3dTree" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#22C55E"/>
                <stop offset="100%" stop-color="#14532D"/>
            </linearGradient>
            <linearGradient id="s3dGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#FEF08A"/>
                <stop offset="100%" stop-color="#CA8A04"/>
            </linearGradient>
        </defs>
        <polygon points="106,18 86,56 126,56" fill="url(#s3dTree)"/>
        <polygon points="106,36 82,76 130,76" fill="url(#s3dTree)"/>
        <polygon points="106,56 78,98 134,98" fill="url(#s3dTree)"/>
        <polygon points="106,8 109,15 117,15 111,20 113,27 106,23 99,27 101,20 95,15 103,15" fill="url(#s3dGold)"/>
        <circle cx="96" cy="64" r="3.5" fill="#FF4B5C"/>
        <circle cx="116" cy="74" r="3.5" fill="#FACC15"/>
        <circle cx="92" cy="86" r="3.5" fill="#38BDF8"/>
        <ellipse cx="64" cy="96" rx="34" ry="28" fill="url(#s3dRed)"/>
        <path d="M24 98 C20 82 32 72 44 82 L48 106 C36 112 27 108 24 98 Z" fill="url(#s3dRed)"/>
        <path d="M104 98 C108 82 96 72 84 82 L80 106 C92 112 101 108 104 98 Z" fill="url(#s3dRed)"/>
        <circle cx="64" cy="56" r="23" fill="url(#s3dFace)"/>
        <path d="M39 50 C41 24 84 22 95 46 L82 54 C68 46 52 46 39 50 Z" fill="url(#s3dRed)"/>
        <path d="M92 45 C106 46 114 58 112 72" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
        <circle cx="113" cy="74" r="7" fill="url(#s3dBeard)"/>
        <rect x="37" y="46" width="54" height="11" rx="5.5" fill="url(#s3dBeard)"/>
        <circle cx="56" cy="55" r="3.2" fill="#1F2937"/>
        <circle cx="72" cy="55" r="3.2" fill="#1F2937"/>
        <circle cx="55" cy="54" r="1.1" fill="#FFFFFF"/>
        <circle cx="71" cy="54" r="1.1" fill="#FFFFFF"/>
        <ellipse cx="64" cy="61" rx="5" ry="3.8" fill="#EF4444"/>
        <path d="M41 64 C47 59 58 61 64 66 C70 61 81 59 87 64 C90 74 80 86 64 86 C48 86 38 74 41 64 Z" fill="url(#s3dBeard)"/>
        <circle cx="34" cy="108" r="9.5" fill="url(#s3dFace)"/>
        <circle cx="94" cy="108" r="9.5" fill="url(#s3dFace)"/>
    </svg>`;

    // เบเกอรี่ 3D: เค้กขอนไม้คริสต์มาส
    const XMAS_YULE_LOG_3D_SVG = `
    <svg width="34" height="28" viewBox="0 0 44 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.22));">
        <defs>
            <linearGradient id="chocoLog" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#8B4513"/>
                <stop offset="100%" stop-color="#4A2208"/>
            </linearGradient>
        </defs>
        <rect x="6" y="13" width="32" height="16" rx="8" fill="url(#chocoLog)"/>
        <ellipse cx="14" cy="21" rx="7" ry="8" fill="#FFF8F0" stroke="#7A3E12" stroke-width="2"/>
        <circle cx="14" cy="21" r="3" fill="#D92634"/>
        <path d="M13 13 Q20 18 26 13 Q32 18 37 13" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="29" cy="10" r="3.5" fill="#EF4444"/>
        <circle cx="33" cy="11" r="2.2" fill="#22C55E"/>
    </svg>`;

    // เบเกอรี่ 3D: คัพเค้กฉลองปีใหม่
    const NEWYEAR_CUPCAKE_3D_SVG = `
    <svg width="32" height="28" viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.22));">
        <polygon points="10,18 30,18 26,32 14,32" fill="#FDE68A" stroke="#D97706" stroke-width="1.5"/>
        <path d="M9 18 C9 10 14 7 20 7 C26 7 31 10 31 18 Z" fill="#60A5FA"/>
        <circle cx="20" cy="5.5" r="3.2" fill="#FACC15"/>
    </svg>`;

    // เบเกอรี่ 3D: เค้ก/ขนมมงคลตรุษจีน
    const CNY_CAKE_3D_SVG = `
    <svg width="32" height="28" viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.22));">
        <path d="M8 28 C8 16 14 11 20 11 C26 11 32 16 32 28 Z" fill="#DC2626" stroke="#FBBF24" stroke-width="1.8"/>
        <path d="M12 20 L20 15 L28 20 L20 25 Z" fill="#FDE047"/>
    </svg>`;

    // เบเกอรี่ 3D: ทาร์ตผลไม้สงกรานต์
    const SONGKRAN_TART_3D_SVG = `
    <svg width="32" height="28" viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.22));">
        <polygon points="8,18 32,18 28,31 12,31" fill="#F59E0B" stroke="#B45309" stroke-width="1.5"/>
        <ellipse cx="20" cy="17" rx="11" ry="5" fill="#FEF3C7"/>
        <circle cx="16" cy="15" r="3.5" fill="#F43F5E"/>
        <circle cx="24" cy="15" r="3.5" fill="#22C55E"/>
    </svg>`;

    const FESTIVALS = {
        default: {
            id: "default",
            label: "ธีมปกติ",
            icon: "🩺",
            swatch: "#0071E3",
            lightBg: "#F5F5F7",
            darkBg: "#000000",
            heroBg: "",
            ledgeBg: "",
            ledgeText: "",
            headline: "",
            subline: "",
            bakeryLabel: "",
            bakerySvg: "",
            heroArt: ""
        },
        christmas: {
            id: "christmas",
            label: "คริสต์มาส",
            icon: "🎄",
            swatch: "#B91C28",
            lightBg: "#FFF7F8",
            darkBg: "#180608",
            heroBg: "linear-gradient(125deg, #B91C28 0%, #8E121C 58%, #630911 100%)",
            ledgeBg: "#FFF8F0",
            ledgeText: "#7F1D1D",
            headline: "MERRY CHRISTMAS",
            subline: "ธีมเทศกาลคริสต์มาสสำหรับวอร์ด • ดูแลผู้ป่วยอย่างอบอุ่นตลอดเทศกาล",
            bakeryLabel: "เค้กขอนไม้คริสต์มาส & คุกกี้เทศกาล",
            bakerySvg: XMAS_YULE_LOG_3D_SVG,
            heroArt: SANTA_HERO_3D_SVG
        },
        newyear: {
            id: "newyear",
            label: "ปีใหม่",
            icon: "🎉",
            swatch: "#1D4ED8",
            lightBg: "#F3F6FC",
            darkBg: "#080D1A",
            heroBg: "linear-gradient(125deg, #1E3A8A 0%, #1D4ED8 60%, #0F172A 100%)",
            ledgeBg: "#FEFCE8",
            ledgeText: "#854D0E",
            headline: "HAPPY NEW YEAR",
            subline: "เริ่มต้นปีใหม่อย่างราบรื่น • พร้อมระบบวางแผนการพยาบาลครบถ้วน",
            bakeryLabel: "คัพเค้กฉลองปีใหม่",
            bakerySvg: NEWYEAR_CUPCAKE_3D_SVG,
            heroArt: `<div style="font-size:68px;line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,0.25));">🥳</div>`
        },
        chinesenewyear: {
            id: "chinesenewyear",
            label: "ตรุษจีน",
            icon: "🧧",
            swatch: "#B91C1C",
            lightBg: "#FFF8F4",
            darkBg: "#190606",
            heroBg: "linear-gradient(125deg, #991B1B 0%, #B91C1C 55%, #7F1D1D 100%)",
            ledgeBg: "#FFFBEB",
            ledgeText: "#92400E",
            headline: "HAPPY CHINESE NEW YEAR",
            subline: "เฮงๆ รวยๆ สุขภาพแข็งแรง • ธีมมงคลโทนแดง-ทองสำหรับหน้าเว็บ",
            bakeryLabel: "เค้กมงคลสีแดง-ทอง",
            bakerySvg: CNY_CAKE_3D_SVG,
            heroArt: `<div style="font-size:68px;line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,0.25));">🐉</div>`
        },
        songkran: {
            id: "songkran",
            label: "สงกรานต์",
            icon: "💧",
            swatch: "#0284C7",
            lightBg: "#F1FAFF",
            darkBg: "#05141D",
            heroBg: "linear-gradient(125deg, #0369A1 0%, #0284C7 60%, #0E7490 100%)",
            ledgeBg: "#F0F9FF",
            ledgeText: "#0369A1",
            headline: "SONGKRAN FESTIVAL",
            subline: "เย็นกายสบายใจรับเทศกาลสงกรานต์ • ธีมฟ้าสดใสสบายตา",
            bakeryLabel: "ทาร์ตผลไม้สดชื่นรับสงกรานต์",
            bakerySvg: SONGKRAN_TART_3D_SVG,
            heroArt: `<div style="font-size:68px;line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,0.25));">🌊</div>`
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

    function cleanupOldDecorations() {
        document.getElementById("festFallingLayer")?.remove();
        document.getElementById("festMascotBuddy")?.remove();
        document.getElementById("festChristmas3dBanner")?.remove();
        document.querySelectorAll(".fest-perched-badge").forEach((el) => el.remove());
        document.querySelectorAll(".fest-anchor-host").forEach((el) => el.classList.remove("fest-anchor-host"));
    }

    function renderHeroShowcase(theme) {
        cleanupOldDecorations();

        const mainApp = document.getElementById("authenticatedMainApp");
        let showcase = document.getElementById("festHeroShowcase");

        if (!theme || theme.id === "default" || !mainApp) {
            if (showcase) showcase.remove();
            return;
        }

        if (!showcase) {
            showcase = document.createElement("div");
            showcase.id = "festHeroShowcase";
            showcase.className = "fest-hero-showcase";
            mainApp.prepend(showcase);
        }

        showcase.innerHTML = `
            <div class="fest-hero-panel" style="background:${theme.heroBg};">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
                    <div style="max-width:34rem;min-width:0;">
                        <div style="display:inline-flex;align-items:center;gap:0.4rem;padding:0.2rem 0.65rem;border-radius:9999px;background:rgba(255,255,255,0.16);font-size:0.7rem;font-weight:600;margin-bottom:0.45rem;">
                            <span>${theme.icon}</span>
                            <span>เทศกาล: ${theme.label}</span>
                        </div>
                        <div style="font-size:clamp(1.35rem,3.6vw,2.2rem);font-weight:800;letter-spacing:0.02em;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,0.22);">
                            ${theme.headline}
                        </div>
                        <p style="font-size:0.8rem;opacity:0.92;margin-top:0.35rem;line-height:1.4;">
                            ${theme.subline}
                        </p>
                        <div class="fest-bakery-tag">
                            ${theme.bakerySvg}
                            <span>${theme.bakeryLabel}</span>
                        </div>
                    </div>
                    <div style="flex-shrink:0;margin-bottom:-2.35rem;z-index:5;">
                        ${theme.heroArt}
                    </div>
                </div>

                <div class="fest-hero-ledge" style="background:${theme.ledgeBg};color:${theme.ledgeText};">
                    <span style="display:inline-flex;align-items:center;gap:0.45rem;font-size:0.75rem;font-weight:700;">
                        ${theme.bakerySvg}
                        <span>ยินดีต้อนรับสู่โหมดธีม ${theme.label}</span>
                    </span>
                    <span style="font-size:0.68rem;opacity:0.8;font-weight:600;">
                        Med Plan Studio
                    </span>
                </div>
            </div>
        `;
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

        renderHeroShowcase(theme);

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
