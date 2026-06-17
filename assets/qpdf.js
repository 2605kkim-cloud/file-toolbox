/* ============================================================
   file-toolbox — qpdf.js  (lazy-loads qpdf-wasm on first use)
   FT.qpdfRun(inputUint8, argsArray, outName) -> Blob (PDF)
   Runs entirely in-memory (Emscripten MEMFS). Nothing uploaded.
   ============================================================ */
(function (g) {
  "use strict";
  const VER = "0.3.0";
  const QPDF_JS = "https://cdn.jsdelivr.net/npm/@neslinesli93/qpdf-wasm@" + VER + "/dist/qpdf.js";
  const QPDF_WASM = "https://cdn.jsdelivr.net/npm/@neslinesli93/qpdf-wasm@" + VER + "/dist/qpdf.wasm";

  async function getFactory() {
    if (typeof g.Module !== "function") {
      if (!g.FT || !g.FT.loadScriptOnce) throw new Error("shared.js must load first");
      await g.FT.loadScriptOnce(QPDF_JS);
    }
    if (typeof g.Module !== "function") throw new Error("Failed to load qpdf-wasm");
    return g.Module;
  }

  g.FT = g.FT || {};
  g.FT.qpdfRun = async function (inputBytes, args, outName) {
    const factory = await getFactory();
    let stderr = "";
    const instance = await factory({
      locateFile: (p) => (p.endsWith(".wasm") ? QPDF_WASM : p),
      noInitialRun: true,
      print: () => {},
      printErr: (s) => { stderr += s + "\n"; },
    });
    instance.FS.writeFile("input.pdf", inputBytes instanceof Uint8Array ? inputBytes : new Uint8Array(inputBytes));
    let code = 0;
    try { instance.callMain(args); }
    catch (e) {
      if (e && (e.name === "ExitStatus" || typeof e.status === "number")) code = e.status || 0;
      else throw e;
    }
    let out = null;
    try { out = instance.FS.readFile(outName); } catch (_) {}
    if (!out || !out.length) throw new Error(stderr.trim() || ("qpdf exited with code " + code));
    return new Blob([out], { type: "application/pdf" });
  };
})(window);
