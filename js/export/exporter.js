export class Exporter {
    constructor(editor) {
        this.editor = editor;
    }

    getCleanHTML() {
        // Clone the content area
        const clone = this.editor.contentArea.cloneNode(true);
        
        // Remove empty paragraphs that are just for typing
        const emptyParas = clone.querySelectorAll('p:empty, p > br:only-child');
        emptyParas.forEach(p => {
            if (p.parentNode && p.textContent.trim() === '') {
                p.parentNode.removeChild(p);
            }
        });

        // Ensure we remove any editor-specific internal attributes here if we add them
        
        return clone.innerHTML;
    }

    generateAutoThemeHTML(htmlContent) {
        // We will fetch the generated CSS via fetching styles or inline them directly.
        // For the sake of zero build-step and encapsulation, we inject the specific variables needed.
        
        const autoThemeCss = `
        :root {
            --iw-primary: #2563EB;
            --iw-bg: #FFFFFF;
            --iw-bg-card: #FFFFFF;
            --iw-border: #E2E8F0;
            --iw-border-focus: #94A3B8;
            --iw-text: #0F172A;
            --iw-text-muted: #64748B;
            --iw-radius: 0.375rem;
            --iw-radius-sm: 0.25rem;
        }

        @media (prefers-color-scheme: dark) {
            :root {
                --iw-primary: #3B82F6;
                --iw-bg: #0F172A;
                --iw-bg-card: #334155;
                --iw-border: #475569;
                --iw-border-focus: #64748B;
                --iw-text: #F8FAFC;
                --iw-text-muted: #CBD5E1;
            }
        }

        body {
            font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol';
            color: var(--iw-text);
            background-color: var(--iw-bg);
            line-height: 1.6;
            margin: 0;
            padding: 2rem;
            max-width: 800px;
            margin: 0 auto;
        }

        h1, h2, h3, h4, h5, h6 {
            margin-top: 1.5em;
            margin-bottom: 0.5em;
            font-weight: 600;
            line-height: 1.2;
            color: var(--iw-text);
        }

        h1 { font-size: 2.25rem; }
        h2 { font-size: 1.875rem; }
        h3 { font-size: 1.5rem; }
        h4 { font-size: 1.25rem; }
        h5 { font-size: 1.125rem; }
        h6 { font-size: 1rem; }

        p { margin-top: 0; margin-bottom: 1rem; }
        
        a {
            color: var(--iw-primary);
            text-decoration: underline;
        }

        ul, ol {
            margin-top: 0;
            margin-bottom: 1rem;
            padding-left: 2rem;
        }

        blockquote {
            border-left: 4px solid var(--iw-border-focus);
            margin: 1.5rem 0;
            padding-left: 1rem;
            color: var(--iw-text-muted);
            font-style: italic;
        }

        pre {
            background-color: var(--iw-bg-card);
            padding: 1rem;
            border-radius: var(--iw-radius);
            border: 1px solid var(--iw-border);
            overflow-x: auto;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
            font-size: 0.875rem;
        }

        code {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
            background-color: var(--iw-bg-card);
            padding: 0.2em 0.4em;
            border-radius: var(--iw-radius-sm);
            font-size: 0.875em;
            border: 1px solid var(--iw-border);
        }

        pre code {
            background-color: transparent;
            padding: 0;
            border: none;
            font-size: inherit;
        }

        img {
            max-width: 100%;
            height: auto;
            border-radius: var(--iw-radius-sm);
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 1rem;
        }

        th, td {
            border: 1px solid var(--iw-border);
            padding: 0.5rem;
            text-align: left;
        }

        th {
            background-color: var(--iw-border);
            font-weight: 600;
        }

        hr {
            border: 0;
            border-top: 1px solid var(--iw-border);
            margin: 2rem 0;
        }
        `;

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Exported Document</title>
    <style>
        ${autoThemeCss}
    </style>
</head>
<body>
    ${htmlContent}
</body>
</html>`;
    }

    downloadAutoThemeHTML() {
        const cleanHTML = this.getCleanHTML();
        const fullHTML = this.generateAutoThemeHTML(cleanHTML);
        
        const blob = new Blob([fullHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'infinity-document.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}
