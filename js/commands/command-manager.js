import { Dialog } from '../ui/dialog.js';
import { ImageProcessor } from '../utils/image-processor.js';

export class CommandManager {
    constructor(editor) {
        this.editor = editor;
    }

    execute(command, value = null) {
        // Save selection before any dialogs steal focus
        const selection = window.getSelection();
        let savedRange = null;
        if (selection.rangeCount > 0) {
            savedRange = selection.getRangeAt(0).cloneRange();
        }

        if (command === 'createLink' && !value) {
            this.openLinkDialog(savedRange);
            return true;
        } else if (command === 'insertImage' && !value) {
            this.openImageDialog(savedRange);
            return true;
        } else if (command === 'print') {
            this.printDocument();
            return true;
        } else if (command === 'viewHtml') {
            this.openHtmlDialog();
            return true;
        }

        this.editor.contentArea.focus();
        
        // Restore selection for immediate commands
        if (savedRange) {
            selection.removeAllRanges();
            selection.addRange(savedRange);
        }
        
        let result = false;
        
        switch (command) {
            case 'formatBlock':
                result = document.execCommand('formatBlock', false, value);
                break;
            case 'insertTable':
                this.insertTable();
                result = true;
                break;
            case 'insertHorizontalRule':
                result = document.execCommand('insertHorizontalRule', false, null);
                break;
            case 'insertCodeBlock':
                this.insertCodeBlock();
                result = true;
                break;
            default:
                result = document.execCommand(command, false, value);
        }
        
        this.editor.triggerChange();
        return result;
    }

    restoreSelection(savedRange) {
        this.editor.contentArea.focus();
        if (savedRange) {
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(savedRange);
        }
    }

    openLinkDialog(savedRange) {
        // Try to get existing text if they highlighted something
        let selectedText = '';
        if (savedRange) {
            selectedText = savedRange.toString();
        }

        const dialog = new Dialog('Insert Link', [
            { name: 'url', label: 'URL', type: 'url', placeholder: 'https://...' },
            { name: 'text', label: 'Display Text', type: 'text', value: selectedText },
            { name: 'blank', label: 'Open in new tab', type: 'checkbox' },
            { name: 'nofollow', label: 'Nofollow (SEO)', type: 'checkbox' }
        ], (data) => {
            this.restoreSelection(savedRange);
            if (data.url) {
                let html = `<a href="${data.url}"`;
                if (data.blank) html += ` target="_blank"`;
                if (data.nofollow) html += ` rel="nofollow"`;
                html += `>${data.text || data.url}</a>`;
                
                document.execCommand('insertHTML', false, html);
                this.editor.triggerChange();
            }
        });
        dialog.open();
    }

    openImageDialog(savedRange) {
        const dialog = new Dialog('Insert Image', [
            { name: 'file', label: 'Upload Local Image', type: 'file', accept: 'image/*' },
            { name: 'url', label: 'Or Image URL', type: 'url', placeholder: 'https://...' },
            { name: 'width', label: 'Width (px)', type: 'number', placeholder: 'Auto' },
            { name: 'height', label: 'Height (px)', type: 'number', placeholder: 'Auto' },
            { name: 'quality', label: 'Compression Quality', type: 'range', min: '0.1', max: '1.0', step: '0.1', value: '0.8' },
            { name: 'grayscale', label: 'Black & White Filter', type: 'checkbox' },
            { name: 'mirror', label: 'Mirror Image', type: 'checkbox' }
        ], async (data) => {
            this.restoreSelection(savedRange);
            
            const source = data.file ? data.file : data.url;
            if (!source) return;

            try {
                // If it's just a URL and no filters/compression are needed, we can just insert it.
                // But since we want to support width/height universally, let's use insertHTML anyway.
                // However, processing external URLs in canvas causes CORS issues.
                
                let imgSrc = '';
                
                if (data.file || data.grayscale || data.mirror || data.quality < 1) {
                    // Process through canvas
                    const result = await ImageProcessor.process(source, {
                        width: data.width,
                        height: data.height,
                        quality: data.quality,
                        grayscale: data.grayscale,
                        mirror: data.mirror
                    });
                    imgSrc = result.base64;
                    // width/height are handled by the processor resizing it
                    const html = `<img src="${imgSrc}" alt="image" />`;
                    document.execCommand('insertHTML', false, html);
                } else {
                    // Standard URL insert with styles
                    let style = '';
                    if (data.width) style += `width: ${data.width}px; `;
                    if (data.height) style += `height: ${data.height}px; `;
                    
                    const html = `<img src="${data.url}" style="${style}" alt="image" />`;
                    document.execCommand('insertHTML', false, html);
                }
                
                this.editor.triggerChange();
            } catch (err) {
                console.error("Image insertion failed", err);
                alert("Failed to process image. If using a URL, the server might block CORS.");
            }
        });
        dialog.open();
    }
    
    printDocument() {
        const content = this.editor.getHTML();
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
            <head>
                <title>Print Document</title>
                <style>
                    body {
                        font-family: 'Inter', system-ui, sans-serif;
                        color: #000;
                        line-height: 1.6;
                        padding: 2rem;
                        max-width: 800px;
                        margin: 0 auto;
                    }
                    img { max-width: 100%; height: auto; }
                    table { width: 100%; border-collapse: collapse; }
                    th, td { border: 1px solid #ddd; padding: 8px; }
                    pre { background: #f4f4f4; padding: 10px; }
                    @media print {
                        body { padding: 0; max-width: none; }
                    }
                </style>
            </head>
            <body>
                ${content}
            </body>
            </html>
        `);
        printWindow.document.close();
        
        // Wait for images to load before printing
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
            printWindow.close();
        }, 250);
    }

    openHtmlDialog() {
        const html = this.editor.getHTML();
        const dialog = new Dialog('View Source Code', [
            { name: 'html_code', label: 'HTML', type: 'textarea', value: html, readonly: true, rows: '15' }
        ], () => {
            // Read-only dialog, nothing to save
        });
        
        // Minor style tweak just for this wide dialog
        dialog.open();
        dialog.dialog.style.maxWidth = '800px';
    }

    insertTable(rows = 3, cols = 3) {
        let html = '<table class="iw-table"><tbody>';
        for (let i = 0; i < rows; i++) {
            html += '<tr>';
            for (let j = 0; j < cols; j++) {
                if (i === 0) {
                    html += '<th>Header</th>';
                } else {
                    html += '<td>Cell</td>';
                }
            }
            html += '</tr>';
        }
        html += '</tbody></table><p><br></p>';
        document.execCommand('insertHTML', false, html);
    }
    
    insertCodeBlock() {
        const html = '<pre><code>// Enter code here...</code></pre><p><br></p>';
        document.execCommand('insertHTML', false, html);
    }

    queryState(command) {
        try {
            if (command === 'formatBlock') {
                return document.queryCommandValue(command);
            }
            return document.queryCommandState(command);
        } catch (e) {
            return false;
        }
    }
}
