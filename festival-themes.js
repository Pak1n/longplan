/* ============================================================================
   Med Plan Studio — Festival Themes Controller (Admin Controlled)
   ============================================================================ */
(function () {
    const STORAGE_KEY = "lp_festival_theme_v1";

    const FESTIVALS = {
        default: {
            id: "default",
            label: "ธีมปกติ",
            swatch: "#0071E3",
            lightBg: "#F5F5F7",
            darkBg: "#000000"
        },
        newyear: {
            id: "newyear",
            label: "ปีใหม่",
            swatch: "#EAB308",
            lightBg: "#F4F7FC",
            darkBg: "#080D1A"
        },
        christmas: {
            id: "christmas",
            label: "คริสต์มาส",
            swatch: "#1B4332",
            lightBg: "#F8F4E6",
            darkBg: "#071710"
        },
        chinesenewyear: {
            id: "chinesenewyear",
            label: "ตรุษจีน",
            swatch: "#C81E1E",
            lightBg: "#FFF6F2",
            darkBg: "#1A0505"
        },
        songkran: {
            id: "songkran",
            label: "สงกรานต์",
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
                        applyFestivalTheme(parsed.festivalTheme, true);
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
        const activeDotEl = document.getElementById("festActiveDot");

        if (activeLabelEl) activeLabelEl.textContent = `ธีมแอดมิน: ${current.label}`;
        if (activeDotEl) activeDotEl.style.backgroundColor = current.swatch;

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
                        <span class="fest-dot" style="background:${t.swatch};"></span>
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
                <span id="festActiveDot" class="fest-dot" style="background:#0071E3;"></span>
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

        // อัปเดตการซ่อน/แสดงปุ่มทันทีเมื่อมีการล็อกอินหรือล็อกเอาต์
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

        // รักษาพื้นหลังตามโหมดกลางวัน/กลางคืนเดิมเมื่อกดสลับโหมด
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
        getThemes: () => Object.keys(FESTIVALS),
        refreshVisibility: syncAdminControlVisibility
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
