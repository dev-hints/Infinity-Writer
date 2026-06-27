<div align="center">
  <img src="assets/infinity-icon.png" alt="Infinity Writer Logo" width="120" />
  
  # Infinity Writer

  <p><strong>A modern, high-performance, framework-independent Rich Text Editor.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/version-1.0.0-blue.svg" alt="Version 1.0.0" />
    <img src="https://img.shields.io/badge/dependencies-0-brightgreen.svg" alt="Zero Dependencies" />
    <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License MIT" />
    <img src="https://img.shields.io/badge/JavaScript-Vanilla-yellow.svg" alt="Vanilla JS" />
  </p>
</div>

---

**Infinity Writer** is a professional-grade, extremely lightweight Rich Text Editor built strictly with HTML5, CSS3, and ES2023+ Vanilla JavaScript. It is designed to be easily embeddable into any web application (CMS, blogs, dashboards) without forcing a specific framework like React, Vue, or Angular. 

Infinity Writer strictly focuses on generating clean, semantic, and production-ready HTML that natively supports dark mode right out of the box.

## ✨ Key Features

- **Zero Dependencies**: Built entirely with Vanilla JavaScript and native DOM APIs. No heavy libraries, no bloat.
- **Framework Agnostic**: Works perfectly with React, Vue, Svelte, Angular, or simple static HTML pages.
- **Advanced Dialogs**: Custom-built modal interfaces for inserting links (with SEO options like `nofollow` and `target="_blank"`) and images.
- **On-the-Fly Image Processing**: Includes an intelligent image processor leveraging the HTML5 `<canvas>` API to resize, compress, mirror, and apply grayscale filters to images locally *before* they are inserted.
- **Theme-Adaptive HTML Export**: Exports clean HTML with injected CSS Custom Properties and `prefers-color-scheme` media queries, allowing your exported documents to automatically adapt to the reader's OS Light/Dark mode.
- **Print & PDF Export**: Native support for stripping editor UI and formatting the document cleanly for printing or saving as a PDF.
- **View Source**: Instantly inspect the raw semantic HTML being generated in real-time.
- **SVG Iconography**: High-quality, fast-rendering inline SVG icons for the entire UI.

## 🚀 Getting Started

### Installation

Because Infinity Writer has zero dependencies, you can simply clone the repository and start using the files directly.

```bash
git clone https://github.com/dev-hints/infinity-writer.git
cd infinity-writer
```

For development and local testing (to avoid CORS issues with ES Modules), a lightweight server is provided:
```bash
npm install
npm run dev
```
Navigate to `http://localhost:3000` to see the live demo.

### Basic Usage

Include the modular CSS files and instantiate the editor in your JavaScript.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <!-- Include Editor Styles -->
    <link rel="stylesheet" href="./css/theme.css">
    <link rel="stylesheet" href="./css/base.css">
    <link rel="stylesheet" href="./css/layout.css">
    <link rel="stylesheet" href="./css/editor.css">
    <link rel="stylesheet" href="./css/toolbar.css">
    <link rel="stylesheet" href="./css/dialog.css">
</head>
<body>
    <!-- Editor Container -->
    <div id="editor-container"></div>

    <!-- Initialize Infinity Writer -->
    <script type="module">
        import { InfinityWriter } from './js/core/editor.js';
        
        const editor = new InfinityWriter('#editor-container', {
            placeholder: 'Start writing your next masterpiece...',
            theme: 'auto' // 'light', 'dark', or 'auto'
        });
    </script>
</body>
</html>
```

## 🛠️ API & Configuration

### `new InfinityWriter(selector, options)`

- **`selector`** *(String | HTMLElement)*: The DOM element where the editor will be mounted.
- **`options`** *(Object)*:
  - `placeholder` (String): Text displayed when the editor is empty.
  - `theme` (String): Force `'light'` or `'dark'` mode, or use `'auto'` to follow system preferences.

### Methods

- **`editor.getHTML()`**: Returns the current raw HTML content of the editor.
- **`editor.setHTML(html)`**: Overwrites the editor content with the provided HTML string.
- **`editor.getText()`**: Returns the plain text representation of the content.
- **`editor.clear()`**: Empties the editor.

## 🏗️ Project Architecture

```
infinity-writer/
├── assets/          # Static assets (logos)
├── css/             # Modular CSS structure
│   ├── base.css
│   ├── dialog.css   # Custom modal styling
│   ├── editor.css
│   ├── layout.css
│   ├── theme.css    # CSS Variables and Dark Mode definitions
│   └── toolbar.css
├── js/
│   ├── commands/    # Document mutation logic (CommandManager)
│   ├── core/        # Main Editor class implementation
│   ├── export/      # Auto-theme HTML and file export logic
│   ├── toolbar/     # UI generation and event binding
│   ├── ui/          # Dialog and component rendering
│   └── utils/       # Image Processor, DOM helpers, SVG Icons
└── index.html       # Development & Demo Page
```

## 🤝 Contributing

We welcome contributions! If you'd like to help improve Infinity Writer (e.g., adding Markdown support, advanced tables, or plugin APIs), please read our [Contributing Guidelines](CONTRIBUTING.md) before submitting a pull request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
<div align="center">
    Designed & Developed with ❤️ by <strong>Strange Infinity</strong>
</div>
