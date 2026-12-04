/* ============================================================================
   Med Plan Studio — Canva-Ready PDF to Editable Vector SVG Converter (Full)
   ============================================================================ */
(function () {
    const PDFJS_VERSION = "3.11.174";
    const PDFJS_CDN = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.js`;
    const PDFJS_WORKER_CDN = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`;

    let pdfJsLoadingPromise = null;
    let currentPdfDoc = null;
    let currentFileName = "document";
    let convertedPages = [];

    function loadPdfJs() {
        if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
            return Promise.resolve(window.pdfjsLib);
        }
        if (pdfJsLoadingPromise) return pdfJsLoadingPromise;

        pdfJsLoadingPromise = new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = PDFJS_CDN;
            script.async = true;
            script.onload = () => {
                if (window.pdfjsLib) {
                    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
                    resolve(window.pdfjsLib);
                } else {
                    reject(new Error("ไม่สามารถโหลด PDF.js ได้"));
                }
            };
            script.onerror = () => reject(new Error("โหลดไลบรารีแปลง PDF ล้มเหลว กรุณาเช็กอินเทอร์เน็ต"));
            document.head.appendChild(script);
        });

        return pdfJsLoadingPromise;
    }

    function optimizeSvgForCanva(svgElement, width, height, options = {}) {
        const { removeBackgroundRect = false, flattenGroups = true } = options;

        svgElement.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        svgElement.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
        svgElement.setAttribute("viewBox", `0 0 ${width} ${height}`);
        svgElement.setAttribute("width", `${width}px`);
        svgElement.setAttribute("height", `${height}px`);
        svgElement.removeAttribute("style");

        if (flattenGroups) {
            svgElement.querySelectorAll("g[clip-path]").forEach((g) => {
                g.removeAttribute("clip-path");
            });
        }

        svgElement.querySelectorAll("text").forEach((textEl) => {
            const currentFont = textEl.getAttribute("font-family") || "";
            if (!currentFont || currentFont.includes("g_d0_")) {
                textEl.setAttribute("font-family", "Prompt, Sarabun, Arial, sans-serif");
            }
            if (textEl.style && textEl.style.fill && !textEl.getAttribute("fill")) {
                textEl.setAttribute("fill", textEl.style.fill);
            }
        });

        if (removeBackgroundRect) {
            const rects = Array.from(svgElement.querySelectorAll("rect, path"));
            for (const el of rects) {
                const fill = (el.getAttribute("fill") || "").toLowerCase();
                if (
                    fill === "#ffffff" ||
                    fill === "#fff" ||
                    fill === "rgb(255,255,255)" ||
                    fill === "rgb(255, 255, 255)"
                ) {
                    const bboxW = parseFloat(el.getAttribute("width") || "0");
                    const bboxH = parseFloat(el.getAttribute("height") || "0");
                    if (bboxW >= width * 0.95 && bboxH >= height * 0.95) {
                        el.remove();
                        break;
                    }
                }
            }
        }

        const serializer = new XMLSerializer();
        let svgStr = serializer.serializeToString(svgElement);
        if (!svgStr.startsWith("<?xml")) {
            svgStr = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n` + svgStr;
        }
        return svgStr;
    }

    async function convertPdfFileToEditableSvgs(file, options = {}, onProgress = null) {
        const pdfjsLib = await loadPdfJs();
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({
            data: arrayBuffer,
            disableFontFace: true,
            useSystemFonts: true,
            stopAtErrors: false
        });

        currentPdfDoc = await loadingTask.promise;
        currentFileName = file.name.replace(/\.pdf$/i, "") || "converted";
        convertedPages = [];

        const totalPages = currentPdfDoc.numPages;
        const scale = options.scale || 1.5;

        for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
            if (typeof onProgress === "function") {
                onProgress(pageNum, totalPages);
            }

            const page = await currentPdfDoc.getPage(pageNum);
            const viewport = page.getViewport({ scale });
            const opList = await page.getOperatorList();

            const svgGfx = new pdfjsLib.SVGGraphics(page.commonObjs, page.objs);
            svgGfx.embedFonts = false;

            let rawSvgEl = null;
            try {
                rawSvgEl = await svgGfx.getSVG(opList, viewport);
            } catch (_) {
                const safeOps = { fnArray: [], argsArray: [] };
                const riskyFns = new Set([
                    pdfjsLib.OPS.showText,
                    pdfjsLib.OPS.showSpacedText,
                    pdfjsLib.OPS.setFont,
                    pdfjsLib.OPS.paintFormXObjectBegin,
                    pdfjsLib.OPS.paintFormXObjectEnd
                ]);
                for (let i = 0; i < opList.fnArray.length; i++) {
                    const fn = opList.fnArray[i];
                    if (!riskyFns.has(fn)) {
                        safeOps.fnArray.push(fn);
                        safeOps.argsArray.push(opList.argsArray[i]);
                    }
                }
                try {
                    rawSvgEl = await svgGfx.getSVG(safeOps, viewport);
                } catch (__) {
                    rawSvgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                }
            }

            const cleanSvgString = optimizeSvgForCanva(
                rawSvgEl,
                Math.round(viewport.width),
                Math.round(viewport.height),
                options
            );

            convertedPages.push({
                pageNum,
                svgString: cleanSvgString,
                width: Math.round(viewport.width),
                height: Math.round(viewport.height)
            });
        }

        return convertedPages;
    }

    function downloadSingleSvg(pageObj) {
        const blob = new Blob([pageObj.svgString], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${currentFileName}_page_${pageObj.pageNum}_canva.svg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function downloadAllSvgsSequentially() {
        convertedPages.forEach((p, idx) => {
            setTimeout(() => downloadSingleSvg(p), idx * 350);
        });
    }

    function buildPdfToSvgUI() {
        document.getElementById("lpPdfSvgLauncherBtn")?.remove();
        document.getElementById("lpPdfSvgModal")?.remove();

        const launcher = document.createElement("button");
        launcher.type = "button";
        launcher.id = "lpPdfSvgLauncherBtn";
        launcher.innerHTML = `<span>📐</span><span>PDF → SVG (Canva)</span>`;
        launcher.style.cssText =
            "position:fixed;bottom:16px;left:16px;z-index:44;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:9999px;border:1px solid rgba(0,0,0,0.12);background:rgba(255,255,255,0.96);color:#1D1D1F;font-size:0.75rem;font-weight:700;box-shadow:0 8px 22px rgba(0,0,0,0.14);backdrop-filter:blur(12px);cursor:pointer;transition:transform 0.15s ease;";
        document.body.appendChild(launcher);

        const modal = document.createElement("div");
        modal.id = "lpPdfSvgModal";
        modal.className = "hidden";
        modal.style.cssText =
            "position:fixed;inset:0;z-index:80;background:rgba(0,0,0,0.5);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:16px;";

        modal.innerHTML = `
            <div id="lpPdfSvgCard" style="width:100%;max-width:680px;max-height:88vh;display:flex;flex-direction:column;border-radius:22px;background:#FFFFFF;color:#1D1D1F;box-shadow:0 28px 60px rgba(0,0,0,0.3);overflow:hidden;">
                <div style="padding:16px 20px;border-bottom:1px solid rgba(128,128,128,0.16);display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <div>
                        <div style="font-size:1rem;font-weight:800;display:flex;align-items:center;gap:6px;">
                            <span>📐</span>
                            <span>แปลงไฟล์ PDF เป็น SVG (แก้ไขใน Canva ได้ทุกชิ้น)</span>
                        </div>
                        <div style="font-size:0.73rem;opacity:0.72;margin-top:2px;">
                            แปลงเป็น Vector แยกข้อความ เส้น และรูปทรง นำเข้า Canva เพื่อคลิกแก้สี/ข้อความได้ทันที
                        </div>
                    </div>
                    <button type="button" id="lpPdfSvgCloseBtn" style="width:30px;height:30px;border-radius:9999px;border:0;background:rgba(128,128,128,0.12);color:inherit;font-weight:700;cursor:pointer;">✕</button>
                </div>

                <div style="padding:18px 20px;overflow-y:auto;display:flex;flex-direction:column;gap:14px;">
                    <label id="lpPdfDropZone" style="border:2px dashed rgba(0,113,227,0.45);border-radius:16px;padding:22px 16px;text-align:center;cursor:pointer;background:rgba(0,113,227,0.04);transition:all 0.15s ease;">
                        <input type="file" id="lpPdfFileInput" accept="application/pdf,.pdf" style="display:none;" />
                        <div style="font-size:2rem;line-height:1;margin-bottom:6px;">📄</div>
                        <div style="font-size:0.86rem;font-weight:700;">คลิกเลือกไฟล์ PDF หรือลากไฟล์มาวางที่นี่</div>
                        <div style="font-size:0.72rem;opacity:0.7;margin-top:4px;">ประมวลผลในเครื่อง 100% ปลอดภัย ไม่ส่งไฟล์ออกนอกเบราว์เซอร์</div>
                    </label>

                    <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;font-size:0.76rem;padding:10px 12px;border-radius:12px;background:rgba(128,128,128,0.07);">
                        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                            <input type="checkbox" id="lpOptRemoveBg" />
                            <span>ลบพื้นหลังสีขาวแผ่นใหญ่ออก (วางซ้อนใน Canva ง่ายขึ้น)</span>
                        </label>
                        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                            <input type="checkbox" id="lpOptUnlockGroups" checked />
                            <span>ปลดล็อก Clip-Path เพื่อให้คลิกแยกชิ้นส่วนใน Canva ได้อิสระ</span>
                        </label>
                    </div>

                    <div id="lpPdfSvgStatus" style="font-size:0.78rem;font-weight:600;color:#0071E3;display:none;"></div>

                    <div id="lpPdfSvgActions" style="display:none;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                        <span id="lpPdfSvgSummary" style="font-size:0.8rem;font-weight:700;"></span>
                        <button type="button" id="lpDownloadAllSvgBtn" style="padding:8px 14px;border-radius:10px;border:0;background:#0071E3;color:#FFFFFF;font-size:0.76rem;font-weight:700;cursor:pointer;">
                            ⬇️ ดาวน์โหลด SVG ทุกหน้า
                        </button>
                    </div>

                    <div id="lpPdfSvgPreviewGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;"></div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const closeBtn = document.getElementById("lpPdfSvgCloseBtn");
        const fileInput = document.getElementById("lpPdfFileInput");
        const dropZone = document.getElementById("lpPdfDropZone");
        const statusEl = document.getElementById("lpPdfSvgStatus");
        const actionsEl = document.getElementById("lpPdfSvgActions");
        const summaryEl = document.getElementById("lpPdfSvgSummary");
        const previewGrid = document.getElementById("lpPdfSvgPreviewGrid");
        const downloadAllBtn = document.getElementById("lpDownloadAllSvgBtn");

        function syncDarkTheme() {
            const isDark = document.documentElement.classList.contains("dark");
            const card = document.getElementById("lpPdfSvgCard");
            launcher.style.background = isDark ? "rgba(28,28,30,0.96)" : "rgba(255,255,255,0.96)";
            launcher.style.color = isDark ? "#F5F5F7" : "#1D1D1F";
            if (card) {
                card.style.background = isDark ? "#1C1C1E" : "#FFFFFF";
                card.style.color = isDark ? "#F5F5F7" : "#1D1D1F";
            }
        }

        function openPdfModal() {
            syncDarkTheme();
            modal.classList.remove("hidden");
            modal.style.display = "flex";
        }

        function closePdfModal() {
            modal.classList.add("hidden");
            modal.style.display = "none";
        }

        launcher.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            openPdfModal();
        });

        closeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            closePdfModal();
        });

        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                closePdfModal();
            }
        });

        downloadAllBtn.addEventListener("click", downloadAllSvgsSequentially);

        async function handleSelectedFile(file) {
            if (!file || !file.name.toLowerCase().endsWith(".pdf")) {
                alert("กรุณาเลือกไฟล์นามสกุล .pdf เท่านั้นครับ");
                return;
            }

            statusEl.style.display = "block";
            statusEl.style.color = "#0071E3";
            statusEl.textContent = "กำลังโหลดเอนจิน Vector และแปลงหน้า PDF...";
            actionsEl.style.display = "none";
            previewGrid.innerHTML = "";

            const options = {
                removeBackgroundRect: document.getElementById("lpOptRemoveBg")?.checked || false,
                flattenGroups: document.getElementById("lpOptUnlockGroups")?.checked || true,
                scale: 1.5
            };

            try {
                const pages = await convertPdfFileToEditableSvgs(file, options, (cur, total) => {
                    statusEl.textContent = `กำลังแปลงหน้า ${cur} จาก ${total} เป็น Vector SVG...`;
                });

                statusEl.style.display = "none";
                actionsEl.style.display = "flex";
                summaryEl.textContent = `แปลงสำเร็จ ${pages.length} หน้า (พร้อมอัปโหลดเข้า Canva)`;

                pages.forEach((p) => {
                    const item = document.createElement("div");
                    item.style.cssText =
                        "border:1px solid rgba(128,128,128,0.2);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px;background:rgba(128,128,128,0.04);";

                    const svgBlob = new Blob([p.svgString], { type: "image/svg+xml;charset=utf-8" });
                    const previewUrl = URL.createObjectURL(svgBlob);

                    item.innerHTML = `
                        <div style="height:150px;border-radius:10px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid rgba(0,0,0,0.08);">
                            <img src="${previewUrl}" alt="Page ${p.pageNum}" style="max-width:100%;max-height:100%;object-fit:contain;" />
                        </div>
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                            <span style="font-size:0.74rem;font-weight:700;">หน้า ${p.pageNum} (${p.width}×${p.height})</span>
                            <button type="button" class="lp-dl-single-svg" style="padding:5px 10px;border-radius:8px;border:0;background:#10B981;color:#FFFFFF;font-size:0.72rem;font-weight:700;cursor:pointer;">
                                โหลด .SVG
                            </button>
                        </div>
                    `;

                    item.querySelector(".lp-dl-single-svg").addEventListener("click", () => {
                        downloadSingleSvg(p);
                    });

                    previewGrid.appendChild(item);
                });
            } catch (err) {
                statusEl.style.display = "block";
                statusEl.style.color = "#EF4444";
                statusEl.textContent = `เกิดข้อผิดพลาด: ${err.message || err}`;
            }
        }

        fileInput.addEventListener("change", (e) => {
            const f = e.target.files?.[0];
            if (f) handleSelectedFile(f);
            fileInput.value = "";
        });

        dropZone.addEventListener("dragover", (e) => {
            e.preventDefault();
            dropZone.style.background = "rgba(0,113,227,0.12)";
        });
        dropZone.addEventListener("dragleave", () => {
            dropZone.style.background = "rgba(0,113,227,0.04)";
        });
        dropZone.addEventListener("drop", (e) => {
            e.preventDefault();
            dropZone.style.background = "rgba(0,113,227,0.04)";
            const f = e.dataTransfer?.files?.[0];
            if (f) handleSelectedFile(f);
        });
    }

    window.MedPlanPdfToSvg = {
        open: () => document.getElementById("lpPdfSvgLauncherBtn")?.click(),
        convertFile: convertPdfFileToEditableSvgs
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", buildPdfToSvgUI);
    } else {
        buildPdfToSvgUI();
    }
})();
