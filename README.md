# 文件工具箱 File Toolbox

纯前端的文件编辑与格式转换集合网站。**所有处理都在浏览器本地完成，文件不上传任何服务器**，可直接部署到 GitHub Pages 等任意静态托管。界面支持**中文 / English 切换**（右上角按钮，记忆选择）。

## 工具一览（21 个）

### 编辑器 `editor/`
- **Markdown 编辑器** — 实时预览、代码高亮、导出 HTML/PDF
- **Mermaid 编辑器** — 流程图/时序图/甘特图/类图/饼图/ER 图，导出 SVG/PNG
- **思维导图编辑器** — Markdown 转脑图，导出 SVG/PNG

### PDF 与文件转换 `pdf/`
- **图片转 PDF** · **文本转 PDF（支持中文）**
- **PDF 转图片**（多页打包 ZIP）· **PDF 合并**（可排序）
- **PDF 加密 / PDF 解锁**（qpdf-wasm，点击时懒加载，内存运行）
- **PDF 文字提取**（含 tesseract.js 中英文 OCR 兜底）
- **EPUB 转 HTML**

### HTML 与 Markdown 互转 `md/`
- **Markdown ⇄ HTML** · **Markdown / HTML 转 PDF**
- **Markdown 转 Word(.docx)** · **Markdown 转图片**

### 各种格式 → Markdown `md/`
- **Word 转 Markdown** · **Excel/CSV 转 Markdown 表格**
- **PDF 转 Markdown**（按字号识别标题）· **EPUB 转 Markdown**

## 目录结构
```
file-toolbox/
├── index.html              # 门户首页（卡片宫格）
├── assets/
│   ├── shared.css          # 设计 token + 组件 + 两套模板布局
│   ├── shared.js           # i18n / 下载 / 拖拽 / 文件队列 / toast
│   ├── epub.js             # EPUB 解析（供 EPUB→HTML / EPUB→MD）
│   └── qpdf.js             # qpdf-wasm 懒加载封装（加密/解锁）
├── editor/  pdf/  md/       # 各工具页面
├── robots.txt  sitemap.xml
```

## 本地运行
CDN、pdf.js worker 与 wasm 在 `file://` 下会失败，必须用 HTTP 起本地服务：
```bash
cd file-toolbox
python -m http.server 8000
# 打开 http://localhost:8000/
```

## 部署
推送整个 `file-toolbox/` 目录到 GitHub Pages（或 Netlify / Vercel / Cloudflare Pages）。所有资源用相对路径，子路径托管也可用。

## 说明与边界
- 所有库通过公共 CDN（jsdelivr / cdnjs）按页按需加载；离线需自行下载并改为本地路径。
- 标注 `beta` 的 PDF→MD / EPUB→MD 为「尽力而为」：仅提取文字层与结构，复杂排版可能丢失。
- 暂未包含需后端引擎（Calibre/LibreOffice）的转换：EPUB↔MOBI/AZW3、PDF→MOBI、PPT/WPS→PDF。
- 第三方库：marked · highlight.js · DOMPurify · mermaid · markmap · jsPDF · pdf.js · pdf-lib · @neslinesli93/qpdf-wasm · tesseract.js · JSZip · turndown(+gfm) · html2pdf.js · html2canvas · @turbodocx/html-to-docx · mammoth · SheetJS。
