/* ============================================================================
   Med Plan Studio — Festival Themes + Global Nurse Avatar (401 Fix & Sync)
   ============================================================================ */
(function () {
    const STORAGE_KEY = "lp_festival_theme_v1";
    const NURSE_AVATAR_KEY = "lp_custom_nurse_avatar_url_v1";
    const DEFAULT_DRIVE_NURSE_URL = "https://drive.google.com/thumbnail?id=14DapSMs6ZI4kLyqyux5xMhBAAQWgkbwG&sz=w800";
    const POLL_INTERVAL_MS = 15000;

    const SANTA_HERO_3D_SVG = `
    <svg width="116" height="116" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 12px 20px rgba(0,0,0,0.28));">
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

    const CHUBBY_GINGERBREAD_SVG = `
    <svg width="88" height="126" viewBox="0 0 100 142" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 10px 16px rgba(0,0,0,0.22));">
        <defs>
            <linearGradient id="chubbyGbGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#CF7E3E"/>
                <stop offset="60%" stop-color="#9E531D"/>
                <stop offset="100%" stop-color="#6F350C"/>
            </linearGradient>
        </defs>
        <line x1="50" y1="0" x2="50" y2="28" stroke="#94A3B8" stroke-width="2.2" stroke-dasharray="3 2"/>
        <circle cx="50" cy="30" r="3.8" fill="#FACC15"/>
        <circle cx="50" cy="50" r="17.5" fill="url(#chubbyGbGrad)"/>
        <ellipse cx="50" cy="84" rx="24.5" ry="21.5" fill="url(#chubbyGbGrad)"/>
        <ellipse cx="22" cy="72" rx="11" ry="7.5" transform="rotate(-16 22 72)" fill="url(#chubbyGbGrad)"/>
        <ellipse cx="78" cy="72" rx="11" ry="7.5" transform="rotate(16 78 72)" fill="url(#chubbyGbGrad)"/>
        <ellipse cx="37" cy="110" rx="9" ry="11.5" fill="url(#chubbyGbGrad)"/>
        <ellipse cx="63" cy="110" rx="9" ry="11.5" fill="url(#chubbyGbGrad)"/>
        <circle cx="43" cy="49" r="2.5" fill="#FFFFFF"/>
        <circle cx="57" cy="49" r="2.5" fill="#FFFFFF"/>
        <circle cx="38" cy="54" r="3" fill="#FDA4AF" opacity="0.8"/>
        <circle cx="62" cy="54" r="3" fill="#FDA4AF" opacity="0.8"/>
        <path d="M44 56 Q50 61 56 56" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M33 66 Q50 73 67 66" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="50" cy="79" r="3.5" fill="#EF4444"/>
        <circle cx="50" cy="90" r="3.5" fill="#22C55E"/>
    </svg>`;

    const CHUBBY_NEWYEAR_CAKE_SVG = `
    <svg width="84" height="120" viewBox="0 0 96 136" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 10px 16px rgba(0,0,0,0.22));">
        <line x1="48" y1="0" x2="48" y2="26" stroke="#94A3B8" stroke-width="2.2"/>
        <circle cx="48" cy="28" r="3.8" fill="#FACC15"/>
        <ellipse cx="48" cy="62" rx="29.5" ry="21.5" fill="#60A5FA"/>
        <path d="M22 64 Q35 74 48 64 Q61 74 74 64" stroke="#FEF08A" stroke-width="4" stroke-linecap="round"/>
        <path d="M24 68 L72 68 L65 114 C64 119 32 119 31 114 Z" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
        <circle cx="48" cy="37" r="4.8" fill="#FACC15"/>
    </svg>`;

    const CHUBBY_CNY_BUN_SVG = `
    <svg width="84" height="120" viewBox="0 0 96 136" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 10px 16px rgba(0,0,0,0.22));">
        <line x1="48" y1="0" x2="48" y2="26" stroke="#D97706" stroke-width="2.2"/>
        <circle cx="48" cy="28" r="3.8" fill="#FACC15"/>
        <ellipse cx="48" cy="80" rx="31" ry="27" fill="#EF4444" stroke="#FBBF24" stroke-width="2.2"/>
        <path d="M40 54 Q48 46 56 54" stroke="#FEF08A" stroke-width="3" stroke-linecap="round"/>
        <circle cx="38" cy="79" r="2.5" fill="#1F2937"/>
        <circle cx="58" cy="79" r="2.5" fill="#1F2937"/>
        <path d="M43 86 Q48 91 53 86" stroke="#FEF08A" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;

    const CHUBBY_SONGKRAN_TART_SVG = `
    <svg width="84" height="120" viewBox="0 0 96 136" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 10px 16px rgba(0,0,0,0.22));">
        <line x1="48" y1="0" x2="48" y2="26" stroke="#0284C7" stroke-width="2.2"/>
        <circle cx="48" cy="28" r="3.8" fill="#38BDF8"/>
        <path d="M18 68 L78 68 L69 110 C68 115 28 115 27 110 Z" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>
        <ellipse cx="48" cy="66" rx="32" ry="13.5" fill="#FEF3C7"/>
        <circle cx="36" cy="63" r="7.5" fill="#FB7185"/>
        <circle cx="60" cy="63" r="7.5" fill="#34D399"/>
        <circle cx="48" cy="59" r="7" fill="#FACC15"/>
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
            heroArt: "",
            hangerSvg: ""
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
            heroArt: SANTA_HERO_3D_SVG,
            hangerSvg: CHUBBY_GINGERBREAD_SVG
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
            heroArt: `<div style="font-size:68px;line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,0.25));">🥳</div>`,
            hangerSvg: CHUBBY_NEWYEAR_CAKE_SVG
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
            heroArt: `<div style="font-size:68px;line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,0.25));">🐉</div>`,
            hangerSvg: CHUBBY_CNY_BUN_SVG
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
            heroArt: `<div style="font-size:68px;line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,0.25));">🌊</div>`,
            hangerSvg: CHUBBY_SONGKRAN_TART_SVG
        }
    };

    let pollTimerId = null;
    let isPulling = false;
    let drive401BlockedUntil = 0;

    function normalizeThemeId(rawId) {
        const clean = String(rawId || "").trim().toLowerCase();
        if (!clean) return "";
        if (FESTIVALS[clean]) return clean;
        if (clean === "xmas" || clean === "christmas_theme") return "christmas";
        if (clean === "new_year" || clean === "new-year") return "newyear";
        if (clean === "chinese_new_year" || clean === "cny") return "chinesenewyear";
        if (clean === "normal") return "default";
        return "";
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

    function extractDriveDirectUrl(rawInput) {
        const val = String(rawInput || "").trim();
        if (!val) return "";
        if (/^https?:\/\//i.test(val) && !val.includes("drive.google.com")) {
            return val;
        }
        const idMatch =
            val.match(/\/d\/([a-zA-Z0-9_-]{10,})/) ||
            val.match(/[?&]id=([a-zA-Z0-9_-]{10,})/) ||
            val.match(/^([a-zA-Z0-9_-]{15,})$/);
        if (idMatch && idMatch[1]) {
            return `https://drive.google.com/thumbnail?id=${encodeURIComponent(idMatch[1])}&sz=w800`;
        }
        return val;
    }

    function findNurseImages() {
        return Array.from(document.querySelectorAll("img")).filter((img) => {
            const alt = (img.getAttribute("alt") || "").toLowerCase();
            const src = (img.getAttribute("src") || "").toLowerCase();
            const id = (img.id || "").toLowerCase();
            const textNear = (img.parentElement?.textContent || "").toLowerCase();
            return (
                id.includes("nurse") ||
                alt.includes("เนิส") ||
                alt.includes("nurse") ||
                src.includes("nurse") ||
                textNear.includes("น้องเนิส")
            );
        });
    }

    function applyNurseAvatar(rawUrl, persist = true, syncCloud = false) {
        const resolvedUrl = extractDriveDirectUrl(rawUrl || DEFAULT_DRIVE_NURSE_URL);
        const imgs = findNurseImages();

        imgs.forEach((img) => {
            if (!img.dataset.festOrigSrc) {
                img.dataset.festOrigSrc = img.getAttribute("src") || "";
            }
            if (resolvedUrl) {
                img.onerror = function () {
                    if (img.dataset.festOrigSrc) {
                        img.src = img.dataset.festOrigSrc;
                    }
                };
                if (img.src !== resolvedUrl) {
                    img.src = resolvedUrl;
                }
            } else if (img.dataset.festOrigSrc) {
                img.src = img.dataset.festOrigSrc;
            }
        });

        if (persist) {
            try {
                localStorage.setItem(NURSE_AVATAR_KEY, resolvedUrl);
            } catch (_) {}
        }

        if (syncCloud && checkIsAdminNow()) {
            pushConfigToCloud(localStorage.getItem(STORAGE_KEY) || "default", resolvedUrl);
        }
    }

    function cleanupOldDecorations() {
        document.getElementById("festFallingLayer")?.remove();
        document.getElementById("festMascotBuddy")?.remove();
        document.getElementById("festChristmas3dBanner")?.remove();
        document.getElementById("festHangingLayer")?.remove();
        document.getElementById("festCornerHanger")?.remove();
        document.getElementById("festDraftHanger")?.remove();
        document.getElementById("festSketchHanger")?.remove();
        document.querySelectorAll(".fest-perched-badge").forEach((el) => el.remove());
        document.querySelectorAll(".fest-anchor-host").forEach((el) => el.classList.remove("fest-anchor-host"));
    }

    function getBannerTargetContainer() {
        return (
            document.getElementById("authenticatedMainApp") ||
            document.querySelector("main") ||
            document.body
        );
    }

    function renderHeroShowcase(theme) {
        cleanupOldDecorations();

        const targetContainer = getBannerTargetContainer();
        let showcase = document.getElementById("festHeroShowcase");

        if (!theme || theme.id === "default") {
            if (showcase) showcase.remove();
            return;
        }

        if (!showcase) {
            showcase = document.createElement("div");
            showcase.id = "festHeroShowcase";
            showcase.className = "fest-hero-showcase";
            targetContainer.prepend(showcase);
        } else if (showcase.parentElement !== targetContainer) {
            targetContainer.prepend(showcase);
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
                    </div>
                    <div style="flex-shrink:0;margin-bottom:-2.35rem;z-index:5;">
                        ${theme.heroArt}
                    </div>
                </div>

                <div class="fest-hero-ledge" style="background:${theme.ledgeBg};color:${theme.ledgeText};">
                    <span style="font-size:0.75rem;font-weight:700;">
                        ${theme.icon} ยินดีต้อนรับสู่โหมดธีม ${theme.label}
                    </span>
                    <span style="font-size:0.68rem;opacity:0.8;font-weight:600;">
                        Med Plan Studio
                    </span>
                </div>
                ${theme.hangerSvg ? `<div class="fest-sketch-hanger" aria-hidden="true">${theme.hangerSvg}</div>` : ""}
            </div>
        `;
    }

    async function pushConfigToCloud(themeId, nurseAvatarUrl) {
        const normalizedTheme = normalizeThemeId(themeId) || "default";
        const currentAvatar =
            typeof nurseAvatarUrl === "string"
                ? nurseAvatarUrl
                : localStorage.getItem(NURSE_AVATAR_KEY) || DEFAULT_DRIVE_NURSE_URL;

        try {
            if (window.appState?.driveAppsScriptUrl) {
                await fetch(window.appState.driveAppsScriptUrl, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        action: "setFestivalTheme",
                        festivalTheme: normalizedTheme,
                        nurseAvatarUrl: currentAvatar,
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

    function applyCloudPayload(payload) {
        if (!payload || typeof payload !== "object") return false;
        let appliedAny = false;

        const incomingTheme = normalizeThemeId(
            payload.festivalTheme || payload.theme || payload.activeFestivalTheme || ""
        );
        if (incomingTheme) {
            const localTheme = normalizeThemeId(localStorage.getItem(STORAGE_KEY) || "") || "default";
            const currentAttr = document.documentElement.getAttribute("data-festival-theme") || "default";
            if (incomingTheme !== localTheme || incomingTheme !== currentAttr) {
                applyFestivalTheme(incomingTheme, true, false);
            } else if (incomingTheme !== "default" && !document.getElementById("festHeroShowcase")) {
                renderHeroShowcase(FESTIVALS[incomingTheme]);
            }
            appliedAny = true;
        }

        const rawAvatar = payload.nurseAvatarUrl || payload.nurseAvatar || "";
        if (typeof rawAvatar === "string" && rawAvatar.trim()) {
            const resolved = extractDriveDirectUrl(rawAvatar);
            const localAvatar = localStorage.getItem(NURSE_AVATAR_KEY) || "";
            if (resolved && resolved !== localAvatar) {
                applyNurseAvatar(resolved, true, false);
            }
            appliedAny = true;
        }

        return appliedAny;
    }

    async function pullConfigFromCloud() {
        if (isPulling) return;
        isPulling = true;

        try {
            let syncedFromSource = false;

            if (window.appState?.driveAppsScriptUrl) {
                const sep = window.appState.driveAppsScriptUrl.includes("?") ? "&" : "?";
                const res = await fetch(`${window.appState.driveAppsScriptUrl}${sep}_t=${Date.now()}`, {
                    cache: "no-store"
                });
                if (res.ok) {
                    const raw = await res.text();
                    let parsed = raw && raw.trim() && raw.trim() !== "null" ? JSON.parse(raw) : null;
                    if (typeof parsed === "string") parsed = JSON.parse(parsed);
                    if (parsed && parsed.data && typeof parsed.data === "object") {
                        syncedFromSource = applyCloudPayload(parsed.data) || syncedFromSource;
                    }
                    syncedFromSource = applyCloudPayload(parsed) || syncedFromSource;
                }
            }

            if (!syncedFromSource && Date.now() > drive401BlockedUntil) {
                const driveFileId = localStorage.getItem("lp_server_drive_file_id");
                const accessToken = window.appState?.googleAccessToken || "";
                const driveKey =
                    window.appState?.driveReadApiKey ||
                    (localStorage.getItem("lp_gemini_api_keys") || "").split(",")[0]?.trim() ||
                    "";

                if (driveFileId && accessToken) {
                    const r = await fetch(
                        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}?alt=media&_t=${Date.now()}`,
                        {
                            cache: "no-store",
                            headers: { Authorization: `Bearer ${accessToken}` }
                        }
                    );
                    if (r.status === 401 || r.status === 403) {
                        drive401BlockedUntil = Date.now() + 5 * 60 * 1000;
                    } else if (r.ok) {
                        const raw = await r.text();
                        let db = raw && raw.trim() && raw.trim() !== "null" ? JSON.parse(raw) : null;
                        if (typeof db === "string") db = JSON.parse(db);
                        if (db && db.data && typeof db.data === "object") {
                            applyCloudPayload(db.data);
                        }
                        applyCloudPayload(db);
                    }
                } else if (driveFileId && driveKey) {
                    const r = await fetch(
                        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}?alt=media&key=${encodeURIComponent(driveKey)}&_t=${Date.now()}`,
                        { cache: "no-store" }
                    );
                    if (r.status === 401 || r.status === 403) {
                        drive401BlockedUntil = Date.now() + 5 * 60 * 1000;
                    } else if (r.ok) {
                        const raw = await r.text();
                        let db = raw && raw.trim() && raw.trim() !== "null" ? JSON.parse(raw) : null;
                        if (typeof db === "string") db = JSON.parse(db);
                        if (db && db.data && typeof db.data === "object") {
                            applyCloudPayload(db.data);
                        }
                        applyCloudPayload(db);
                    }
                }
            }
        } catch (_) {} finally {
            isPulling = false;
        }
    }

    function startAutoSyncLoop() {
        if (pollTimerId) {
            clearInterval(pollTimerId);
            pollTimerId = null;
        }

        pollTimerId = setInterval(() => {
            if (document.visibilityState === "visible") {
                pullConfigFromCloud();
            }
        }, POLL_INTERVAL_MS);

        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
                const saved = normalizeThemeId(localStorage.getItem(STORAGE_KEY) || "") || "default";
                applyFestivalTheme(saved, false, false);
                pullConfigFromCloud();
            }
        });

        window.addEventListener("pageshow", () => {
            const saved = normalizeThemeId(localStorage.getItem(STORAGE_KEY) || "") || "default";
            applyFestivalTheme(saved, false, false);
            pullConfigFromCloud();
        });

        document.addEventListener(
            "pointerdown",
            () => {
                pullConfigFromCloud();
            },
            { once: true, passive: true }
        );
    }

    function applyFestivalTheme(themeId, persist = true, syncCloud = false) {
        const normalized = normalizeThemeId(themeId) || "default";
        const theme = FESTIVALS[normalized] ? FESTIVALS[normalized] : FESTIVALS.default;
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
            pushConfigToCloud(theme.id);
        }
    }

    function updateWidgetUI(activeId) {
        const current = FESTIVALS[activeId] || FESTIVALS.default;
        const activeLabelEl = document.getElementById("festActiveLabel");
        const activeIconEl = document.getElementById("festActiveIcon");

        if (activeLabelEl) activeLabelEl.textContent = `ธีมแอดมิน: ${current.label}`;
        if (activeIconEl) activeIconEl.textContent = current.icon;

        document.querySelectorAll(".fest-theme-option[data-fest-id]").forEach((btn) => {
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
                <div style="height:1px;background:rgba(128,128,128,0.2);margin:0.35rem 0;"></div>
                <button type="button" id="festSetNurseAvatarBtn" class="fest-theme-option">
                    <span style="display:inline-flex;align-items:center;gap:0.5rem;">
                        <span style="font-size:0.95rem;line-height:1;">🖼️</span>
                        <span>เปลี่ยนรูปน้องเนิส (Drive)</span>
                    </span>
                    <span>›</span>
                </button>
            </div>
            <button type="button" id="festThemeToggleBtn" class="fest-pill-btn" aria-label="ตั้งค่าธีมเทศกาล (เฉพาะแอดมิน)">
                <span id="festActiveIcon" style="font-size:0.95rem;line-height:1;">🩺</span>
                <span id="festActiveLabel">ธีมแอดมิน: ปกติ</span>
            </button>
        `;

        document.body.appendChild(wrap);

        const toggleBtn = document.getElementById("festThemeToggleBtn");
        const popover = document.getElementById("festThemePopover");
        const avatarBtn = document.getElementById("festSetNurseAvatarBtn");

        toggleBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!checkIsAdminNow()) {
                popover?.classList.add("hidden");
                return;
            }
            popover?.classList.toggle("hidden");
        });

        popover?.querySelectorAll(".fest-theme-option[data-fest-id]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (!checkIsAdminNow()) return;
                const chosen = btn.getAttribute("data-fest-id") || "default";
                applyFestivalTheme(chosen, true, true);
                popover?.classList.add("hidden");
            });
        });

        avatarBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!checkIsAdminNow()) return;
            popover?.classList.add("hidden");
            const currentSaved = localStorage.getItem(NURSE_AVATAR_KEY) || DEFAULT_DRIVE_NURSE_URL;
            const input = window.prompt(
                "วางลิงก์หรือ File ID ของรูปน้องเนิสใน Google Drive (เว้นว่างเพื่อใช้รูปเริ่มต้นจาก Drive):",
                currentSaved
            );
            if (input === null) return;
            applyNurseAvatar(input.trim() || DEFAULT_DRIVE_NURSE_URL, true, true);
        });

        document.addEventListener("click", () => {
            popover?.classList.add("hidden");
        });

        ["userAuthBtn", "logoutUserBtn", "submitAuthBtn"].forEach((id) => {
            document.getElementById(id)?.addEventListener("click", () => {
                setTimeout(() => {
                    syncAdminControlVisibility();
                    const saved = normalizeThemeId(localStorage.getItem(STORAGE_KEY) || "") || "default";
                    applyFestivalTheme(saved, false, false);
                }, 150);
                setTimeout(() => {
                    syncAdminControlVisibility();
                    const saved = normalizeThemeId(localStorage.getItem(STORAGE_KEY) || "") || "default";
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
            if (e.key === NURSE_AVATAR_KEY && e.newValue) {
                applyNurseAvatar(e.newValue, false, false);
            }
        });

        const themeBtn = document.getElementById("themeToggleBtn");
        themeBtn?.addEventListener("click", () => {
            setTimeout(() => {
                const saved = normalizeThemeId(localStorage.getItem(STORAGE_KEY) || "") || "default";
                applyFestivalTheme(saved, false, false);
            }, 0);
        });
    }

    function init() {
        buildThemeWidget();

        let savedTheme = "default";
        let savedAvatar = DEFAULT_DRIVE_NURSE_URL;
        try {
            savedTheme = normalizeThemeId(localStorage.getItem(STORAGE_KEY) || "") || "default";
            savedAvatar = localStorage.getItem(NURSE_AVATAR_KEY) || DEFAULT_DRIVE_NURSE_URL;
        } catch (_) {}

        applyFestivalTheme(savedTheme, false, false);
        applyNurseAvatar(savedAvatar, false, false);
        pullConfigFromCloud();
        startAutoSyncLoop();

        const observer = new MutationObserver(() => {
            const latestAvatar = localStorage.getItem(NURSE_AVATAR_KEY) || DEFAULT_DRIVE_NURSE_URL;
            applyNurseAvatar(latestAvatar, false, false);

            const activeTheme = normalizeThemeId(localStorage.getItem(STORAGE_KEY) || "") || "default";
            if (activeTheme !== "default" && !document.getElementById("festHeroShowcase")) {
                renderHeroShowcase(FESTIVALS[activeTheme]);
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    window.MedPlanFestivalThemes = {
        setTheme: (id) => {
            if (!checkIsAdminNow()) return false;
            applyFestivalTheme(id, true, true);
            return true;
        },
        setThemeFromCloud: (id) => {
            const normalized = normalizeThemeId(id);
            if (!normalized || !FESTIVALS[normalized]) return false;
            applyFestivalTheme(normalized, true, false);
            return true;
        },
        setNurseAvatar: (url) => {
            if (!checkIsAdminNow()) return false;
            applyNurseAvatar(url, true, true);
            return true;
        },
        setNurseAvatarFromCloud: (url) => {
            if (!url) return false;
            applyNurseAvatar(url, true, false);
            return true;
        },
        syncNow: pullConfigFromCloud,
        getThemes: () => Object.keys(FESTIVALS),
        refreshVisibility: syncAdminControlVisibility
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
