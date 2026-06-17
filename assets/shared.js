/* ============================================================
   文件工具箱 file-toolbox — shared.js
   i18n (zh/en) · download/zip · drag-drop · toast · file queue
   ============================================================ */
(function (global) {
  "use strict";

  /* ---------------- i18n ---------------- */
  const LANG_KEY = "ft-lang";
  let lang =
    localStorage.getItem(LANG_KEY) ||
    ((navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en");

  // shared/common strings — reference with data-i18n="@key"
  const DICT = {
    zh: {
      "@home": "返回首页",
      "@local": "100% 本地处理",
      "@localShort": "100% 本地",
      "@start": "开始转换",
      "@reset": "重置",
      "@clear": "清空",
      "@choose": "选择文件",
      "@dropHere": "拖拽文件到这里",
      "@orClick": "或点击选择文件",
      "@fileList": "文件列表",
      "@downloadAll": "打包下载 ZIP",
      "@download": "下载",
      "@copy": "复制",
      "@copied": "已复制到剪贴板",
      "@export": "导出",
      "@usage": "使用说明",
      "@features": "功能特点",
      "@scenes": "使用场景",
      "@steps": "操作步骤",
      "@note": "注意",
      "@emptyTitle": "请选择要处理的文件",
      "@emptySub": "支持拖拽，可批量选择",
      "@needFiles": "请先选择文件",
      "@processing": "处理中…",
      "@done": "完成",
      "@failed": "失败",
      "@allDone": "全部完成",
      "@noBackend": "纯前端处理，文件不会上传到任何服务器",
      "@toolbox": "文件工具箱",
    },
    en: {
      "@home": "Home",
      "@local": "100% local processing",
      "@localShort": "100% local",
      "@start": "Convert",
      "@reset": "Reset",
      "@clear": "Clear",
      "@choose": "Choose files",
      "@dropHere": "Drag & drop files here",
      "@orClick": "or click to choose files",
      "@fileList": "File list",
      "@downloadAll": "Download all as ZIP",
      "@download": "Download",
      "@copy": "Copy",
      "@copied": "Copied to clipboard",
      "@export": "Export",
      "@usage": "How to use",
      "@features": "Features",
      "@scenes": "Use cases",
      "@steps": "Steps",
      "@note": "Note",
      "@emptyTitle": "Choose files to process",
      "@emptySub": "Drag & drop or batch select",
      "@needFiles": "Please choose files first",
      "@processing": "Processing…",
      "@done": "Done",
      "@failed": "Failed",
      "@allDone": "All done",
      "@noBackend": "Everything runs in your browser — files are never uploaded.",
      "@toolbox": "File Toolbox",
    },
  };

  function registerI18n(obj) {
    if (obj.zh) Object.assign(DICT.zh, obj.zh);
    if (obj.en) Object.assign(DICT.en, obj.en);
  }
  function t(key) {
    const d = DICT[lang] || DICT.en;
    return key in d ? d[key] : (DICT.en[key] !== undefined ? DICT.en[key] : key);
  }
  function applyI18n(root) {
    root = root || document;
    root.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    root.querySelectorAll("[data-i18n-html]").forEach((el) => {
      el.innerHTML = t(el.getAttribute("data-i18n-html"));
    });
    root.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph")));
    });
    root.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
    });
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    // toggle button label shows the OTHER language
    document.querySelectorAll(".lang-toggle").forEach((btn) => {
      btn.textContent = lang === "zh" ? "EN" : "中";
      btn.setAttribute("title", lang === "zh" ? "Switch to English" : "切换为中文");
    });
    // pages can react
    document.dispatchEvent(new CustomEvent("ft:langchange", { detail: { lang } }));
  }
  function setLang(l) {
    lang = l;
    localStorage.setItem(LANG_KEY, l);
    applyI18n();
  }
  function toggleLang() { setLang(lang === "zh" ? "en" : "zh"); }
  function getLang() { return lang; }

  /* ---------------- theme (light / dark) ---------------- */
  const THEME_KEY = "ft-theme";
  let theme = localStorage.getItem(THEME_KEY) || "dark";
  const SUN_SVG =
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4l1.4-1.4M18 6l1.4-1.4"/></svg>`;
  const MOON_SVG =
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.3 6.3 0 0 0 10.5 10.5z"/></svg>`;
  // apply the stored theme to <html> as early as possible to limit flash
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme === "light" ? "light" : "dark";
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme === "light" ? "light" : "dark";
    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      btn.innerHTML = theme === "dark" ? SUN_SVG : MOON_SVG;
      btn.setAttribute("title", theme === "dark" ? "切换到浅色 · Light theme" : "切换到深色 · Dark theme");
      btn.setAttribute("aria-label", btn.getAttribute("title"));
    });
    document.dispatchEvent(new CustomEvent("ft:themechange", { detail: { theme } }));
  }
  function setTheme(t) { theme = t; localStorage.setItem(THEME_KEY, t); applyTheme(); }
  function toggleTheme() { setTheme(theme === "dark" ? "light" : "dark"); }
  function getTheme() { return theme; }

  /* ---------------- download helpers ---------------- */
  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function downloadText(text, name, mime) {
    downloadBlob(new Blob([text], { type: (mime || "text/plain") + ";charset=utf-8" }), name);
  }
  async function downloadAllAsZip(items, zipName) {
    if (!items.length) return;
    if (items.length === 1) { downloadBlob(items[0].blob, items[0].name); return; }
    if (typeof JSZip === "undefined") throw new Error("JSZip not loaded");
    const zip = new JSZip(), used = new Map();
    items.forEach(({ blob, name }) => {
      let n = name;
      if (used.has(n)) {
        const c = used.get(n) + 1; used.set(n, c);
        const d = n.lastIndexOf("."); n = d > 0 ? n.slice(0, d) + "_" + c + n.slice(d) : n + "_" + c;
      } else used.set(n, 1);
      zip.file(n, blob);
    });
    const out = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
    downloadBlob(out, zipName || "file-toolbox-output.zip");
  }

  /* ---------------- misc helpers ---------------- */
  function fmtSize(bytes) {
    if (bytes === 0 || bytes == null) return "0 B";
    const u = ["B", "KB", "MB", "GB"], i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(i ? 1 : 0) + " " + u[i];
  }
  function stripExt(name) { const i = name.lastIndexOf("."); return i > 0 ? name.slice(0, i) : name; }
  function extOf(name) { const i = name.lastIndexOf("."); return i >= 0 ? name.slice(i + 1).toLowerCase() : ""; }

  let toastTimer = null;
  function showToast(msg, type) {
    let el = document.querySelector(".toast");
    if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); }
    el.textContent = msg;
    el.className = "toast show" + (type ? " " + type : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "toast" + (type ? " " + type : ""); }, 2600);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); showToast(t("@copied"), "success"); }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta);
      ta.select(); try { document.execCommand("copy"); showToast(t("@copied"), "success"); }
      finally { ta.remove(); }
    }
  }

  function readAsArrayBuffer(file) {
    return new Promise((res, rej) => {
      const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsArrayBuffer(file);
    });
  }
  function readAsText(file) {
    return new Promise((res, rej) => {
      const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsText(file);
    });
  }
  function readAsDataURL(file) {
    return new Promise((res, rej) => {
      const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file);
    });
  }
  function loadScriptOnce(src) {
    return new Promise((res, rej) => {
      if (document.querySelector(`script[src="${src}"]`)) return res();
      const s = document.createElement("script");
      s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
  }

  /* ---------------- drag & drop ---------------- */
  let dragCounter = 0;
  function setupDropzone(opts) {
    // {zone, input, onFiles, accept}
    const { zone, input, onFiles } = opts;
    if (input) {
      zone.addEventListener("click", (e) => { if (e.target.tagName !== "BUTTON" && e.target.closest("button")) return; input.click(); });
      const chooseBtn = zone.querySelector("[data-choose]");
      if (chooseBtn) chooseBtn.addEventListener("click", (e) => { e.stopPropagation(); input.click(); });
      input.addEventListener("change", () => { if (input.files.length) onFiles(Array.from(input.files)); input.value = ""; });
    }
    ["dragenter", "dragover"].forEach((ev) =>
      window.addEventListener(ev, (e) => {
        if (!e.dataTransfer || !Array.from(e.dataTransfer.types).includes("Files")) return;
        e.preventDefault();
        if (ev === "dragenter") { dragCounter++; document.body.classList.add("global-dragging"); }
        zone.classList.add("dragover");
      })
    );
    window.addEventListener("dragleave", (e) => {
      if (--dragCounter <= 0) { dragCounter = 0; document.body.classList.remove("global-dragging"); zone.classList.remove("dragover"); }
    });
    window.addEventListener("drop", (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types).includes("Files")) return;
      e.preventDefault();
      dragCounter = 0; document.body.classList.remove("global-dragging"); zone.classList.remove("dragover");
      if (e.dataTransfer.files.length) onFiles(Array.from(e.dataTransfer.files));
    });
  }

  /* ---------------- reusable file queue (Template B) ---------------- */
  function createQueue(opts) {
    // {listEl, countEl, emptyHTML, multiple=true, onChange}
    const items = [];
    const { listEl, countEl } = opts;
    const multiple = opts.multiple !== false;

    function render() {
      if (countEl) countEl.textContent = items.length;
      if (!items.length && opts.emptyHTML) { listEl.innerHTML = opts.emptyHTML; }
      else {
        listEl.innerHTML = "";
        items.forEach((it, i) => listEl.appendChild(row(it, i)));
      }
      if (opts.onChange) opts.onChange(items);
    }
    function row(it, i) {
      const li = document.createElement("li");
      li.className = "file-item";
      const ext = (extOf(it.file.name) || "?").slice(0, 4).toUpperCase();
      let statusHtml = "";
      if (it.error) statusHtml = `<div class="fi-status error">${it.error}</div>`;
      else if (it.status === "done") statusHtml = `<div class="fi-status done">✓ ${t("@done")}</div>`;
      else if (it.status === "processing")
        statusHtml = `<div class="progress"><div style="width:${it.progress || 0}%"></div></div>`;
      li.innerHTML =
        `<div class="fi-icon">${ext}</div>
         <div class="fi-main">
           <div class="fi-name">${escapeHtml(it.file.name)}</div>
           <div class="fi-meta">${fmtSize(it.file.size)}${it.note ? " · " + it.note : ""}</div>
           ${statusHtml}
         </div>
         <div class="fi-actions"></div>`;
      const actions = li.querySelector(".fi-actions");
      if (it.resultBlob) {
        const dl = document.createElement("button");
        dl.className = "btn small primary"; dl.textContent = t("@download");
        dl.onclick = () => downloadBlob(it.resultBlob, it.resultName || it.file.name);
        actions.appendChild(dl);
      }
      const rm = document.createElement("button");
      rm.className = "fi-remove"; rm.innerHTML = "✕"; rm.title = "remove";
      rm.onclick = () => { items.splice(i, 1); render(); };
      actions.appendChild(rm);
      return li;
    }

    return {
      items,
      add(files) {
        const arr = Array.from(files);
        if (!multiple) { items.length = 0; if (arr.length) items.push({ file: arr[0], status: "idle" }); }
        else arr.forEach((f) => items.push({ file: f, status: "idle" }));
        render();
      },
      clear() { items.length = 0; render(); },
      render,
      setStatus(i, status) { items[i].status = status; render(); },
      setProgress(i, pct) { items[i].status = "processing"; items[i].progress = pct; render(); },
      setResult(i, blob, name) { items[i].status = "done"; items[i].resultBlob = blob; items[i].resultName = name; render(); },
      setError(i, msg) { items[i].status = "error"; items[i].error = msg; render(); },
      results() { return items.filter((it) => it.resultBlob).map((it) => ({ blob: it.resultBlob, name: it.resultName })); },
    };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------------- markdown cleanup (for X -> Markdown) ---------------- */
  function cleanHtmlForMd(html) {
    try {
      const doc = new DOMParser().parseFromString(html, "text/html");
      doc.querySelectorAll("script,style,link,meta,noscript,iframe,head,template").forEach((el) => el.remove());
      return doc.body ? doc.body.innerHTML : html;
    } catch (e) { return html; }
  }
  function tidyMarkdown(md) {
    return String(md)
      .replace(/ /g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/^[ \t]+$/gm, "")
      .trim();
  }

  /* ---------------- high-res SVG -> PNG ---------------- */
  // local content bbox of the inner <g> (computed on the LIVE element)
  function localBox(svgEl, pad) {
    pad = pad || 0;
    try {
      const bb = (svgEl.querySelector("g") || svgEl).getBBox();
      return { x: bb.x - pad, y: bb.y - pad, w: Math.max(Math.ceil(bb.width + pad * 2), 1), h: Math.max(Math.ceil(bb.height + pad * 2), 1) };
    } catch (e) {
      const r = svgEl.getBoundingClientRect();
      return { x: 0, y: 0, w: Math.max(Math.ceil(r.width), 1), h: Math.max(Math.ceil(r.height), 1) };
    }
  }
  // build an export clone framed to its content: neutralize the outer <g> pan/zoom transform so
  // local-bbox coords match the rendered position (fixes markmap; safe for mermaid's margin transform)
  function exportClone(svgEl, box) {
    const clone = svgEl.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const g = clone.querySelector("g");
    if (g) g.removeAttribute("transform");
    clone.removeAttribute("style");
    clone.setAttribute("width", box.w); clone.setAttribute("height", box.h);
    clone.setAttribute("viewBox", box.x + " " + box.y + " " + box.w + " " + box.h);
    return clone;
  }

  // browser <canvas> has a hard size limit (~16384 px per side in Chromium); going past it
  // yields a blank bitmap or a null toBlob. Clamp the export scale so it never happens.
  const MAX_CANVAS_PX = 16384;
  async function svgToPng(svgEl, opts) {
    opts = opts || {};
    let scale = opts.scale || 3;
    const pad = opts.pad != null ? opts.pad : 16;
    const box = localBox(svgEl, pad);
    let x = box.x, y = box.y, w = box.w, h = box.h;
    const fitScale = Math.min(MAX_CANVAS_PX / w, MAX_CANVAS_PX / h);
    if (scale > fitScale) scale = Math.max(0.1, fitScale);
    const clone = exportClone(svgEl, box);
    if (opts.bg) {
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", x); rect.setAttribute("y", y);
      rect.setAttribute("width", w); rect.setAttribute("height", h);
      rect.setAttribute("fill", opts.bg);
      clone.insertBefore(rect, clone.firstChild);
    }
    if (opts.extraCss) {
      const st = document.createElementNS("http://www.w3.org/2000/svg", "style");
      st.textContent = opts.extraCss; clone.appendChild(st);
    }
    const xml = new XMLSerializer().serializeToString(clone);
    const url = "data:image/svg+xml;charset=utf-8;base64," + btoa(unescape(encodeURIComponent(xml)));
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
        const ctx = canvas.getContext("2d");
        if (opts.bg) { ctx.fillStyle = opts.bg; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((b) => b ? resolve(b) : reject(new Error("图片过大，导出失败 · image too large to export")), "image/png");
      };
      img.onerror = reject;
      img.src = url;
    });
  }
  function svgString(svgEl, opts) {
    opts = opts || {};
    const box = localBox(svgEl, opts.pad != null ? opts.pad : 16);
    const clone = exportClone(svgEl, box);
    if (opts.bg) {
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", box.x); rect.setAttribute("y", box.y);
      rect.setAttribute("width", box.w); rect.setAttribute("height", box.h); rect.setAttribute("fill", opts.bg);
      clone.insertBefore(rect, clone.firstChild);
    }
    return new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" });
  }

  /* ---------------- icons / logo ---------------- */
  const LOGO_SVG =
    `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 3h8l6 6v12H5V3z" stroke="white" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M13 3v6h6" stroke="white" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8 13h8M8 16.5h5" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;

  /* ---------------- auto-wire on load ---------------- */
  function init() {
    // inject a theme toggle into every header's action group (before the lang toggle)
    document.querySelectorAll(".header-actions").forEach((actions) => {
      if (actions.querySelector(".theme-toggle")) return;
      const btn = document.createElement("button");
      btn.className = "theme-toggle";
      btn.type = "button";
      const langBtn = actions.querySelector(".lang-toggle");
      actions.insertBefore(btn, langBtn || actions.firstChild);
    });
    document.querySelectorAll(".theme-toggle").forEach((btn) => btn.addEventListener("click", toggleTheme));
    document.querySelectorAll(".lang-toggle").forEach((btn) => btn.addEventListener("click", toggleLang));
    document.querySelectorAll("[data-logo]").forEach((el) => { el.innerHTML = LOGO_SVG; });
    applyTheme();
    applyI18n();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  global.FT = {
    registerI18n, t, applyI18n, setLang, toggleLang, getLang,
    setTheme, toggleTheme, getTheme,
    downloadBlob, downloadText, downloadAllAsZip,
    fmtSize, stripExt, extOf, escapeHtml,
    showToast, copyText,
    readAsArrayBuffer, readAsText, readAsDataURL, loadScriptOnce,
    setupDropzone, createQueue, LOGO_SVG,
    cleanHtmlForMd, tidyMarkdown, svgToPng, svgString,
  };
})(window);
