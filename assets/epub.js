/* ============================================================
   file-toolbox — epub.js  (requires JSZip global)
   FT.parseEpub(arrayBuffer) -> { title, chapters:[{title, html}] }
   Images are inlined as data URLs. Spine order preserved.
   ============================================================ */
(function (g) {
  "use strict";
  function normalize(path) {
    const parts = [];
    for (const seg of String(path).split("/")) {
      if (seg === "" || seg === ".") continue;
      if (seg === "..") { parts.pop(); continue; }
      parts.push(seg);
    }
    return parts.join("/");
  }
  function dir(path) { const i = path.lastIndexOf("/"); return i >= 0 ? path.slice(0, i + 1) : ""; }
  function guessMime(p) {
    const e = (p.split(".").pop() || "").toLowerCase();
    return { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", svg: "image/svg+xml", webp: "image/webp" }[e] || "image/png";
  }
  function findFile(zip, path) {
    if (zip.file(path)) return zip.file(path);
    const lower = path.toLowerCase();
    let found = null;
    zip.forEach((rel, f) => { if (!found && rel.toLowerCase() === lower) found = f; });
    return found;
  }

  async function parseEpub(arrayBuffer) {
    if (typeof JSZip === "undefined") throw new Error("JSZip not loaded");
    const zip = await JSZip.loadAsync(arrayBuffer);
    const containerFile = findFile(zip, "META-INF/container.xml");
    if (!containerFile) throw new Error("Invalid EPUB (no container.xml)");
    const cdoc = new DOMParser().parseFromString(await containerFile.async("string"), "application/xml");
    const rootfile = cdoc.querySelector("rootfile");
    if (!rootfile) throw new Error("Invalid EPUB (no rootfile)");
    const opfPath = rootfile.getAttribute("full-path");
    const opfDir = dir(opfPath);
    const opfFile = findFile(zip, opfPath);
    if (!opfFile) throw new Error("Invalid EPUB (no OPF)");
    const opf = new DOMParser().parseFromString(await opfFile.async("string"), "application/xml");

    let title = "epub";
    const tEl = opf.getElementsByTagName("dc:title")[0] || opf.querySelector("title");
    if (tEl && tEl.textContent.trim()) title = tEl.textContent.trim();

    const manifest = {};
    opf.querySelectorAll("manifest > item").forEach((it) => {
      manifest[it.getAttribute("id")] = { href: it.getAttribute("href"), type: it.getAttribute("media-type") };
    });
    const spine = Array.from(opf.querySelectorAll("spine > itemref")).map((r) => r.getAttribute("idref"));

    const imgCache = {};
    async function imgDataUrl(path, type) {
      if (imgCache[path]) return imgCache[path];
      const f = findFile(zip, path); if (!f) return null;
      const b64 = await f.async("base64");
      const url = "data:" + (type || guessMime(path)) + ";base64," + b64;
      imgCache[path] = url; return url;
    }

    const chapters = [];
    for (const idref of spine) {
      const item = manifest[idref]; if (!item || !item.href) continue;
      if (item.type && item.type.indexOf("image") === 0) continue;
      const chPath = normalize(opfDir + item.href.split("#")[0]);
      const chFile = findFile(zip, chPath); if (!chFile) continue;
      const raw = await chFile.async("string");
      const doc = new DOMParser().parseFromString(raw, "text/html");
      const chDir = dir(chPath);
      const imgs = Array.from(doc.querySelectorAll("img, image"));
      for (const im of imgs) {
        let attr = im.hasAttribute("src") ? "src" : (im.getAttribute("xlink:href") != null ? "xlink:href" : (im.hasAttribute("href") ? "href" : null));
        if (!attr) continue;
        const s = im.getAttribute(attr);
        if (!s || s.startsWith("data:")) continue;
        const p = normalize(chDir + decodeURIComponent(s.split("#")[0]));
        const url = await imgDataUrl(p);
        if (url) im.setAttribute(attr, url);
      }
      const body = doc.body || doc.documentElement;
      const head = doc.querySelector("h1,h2,h3,title");
      chapters.push({ title: head ? head.textContent.trim() : "", html: body ? body.innerHTML : "" });
    }
    if (!chapters.length) throw new Error("No readable chapters found");
    return { title, chapters };
  }

  g.FT = g.FT || {};
  g.FT.parseEpub = parseEpub;
})(window);
