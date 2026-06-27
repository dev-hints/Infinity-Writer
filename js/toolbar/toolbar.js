import { Icons } from '../utils/icons.js';
import { createElement } from '../utils/dom.js';

export class Toolbar {
    constructor(editor) {
        this.editor = editor;
        this.container = createElement('div', 'iw-toolbar');
        this.buttons = new Map();
        
        this.init();
    }

    init() {
        this.createGroups();
        this.bindEvents();
    }

    createGroups() {
        // Group 1: History
        this.createGroup([
            { name: 'undo', icon: Icons.undo, command: 'undo', tooltip: 'Undo (Ctrl+Z)' },
            { name: 'redo', icon: Icons.redo, command: 'redo', tooltip: 'Redo (Ctrl+Y)' }
        ]);

        // Group 2: Formatting
        this.createGroup([
            { name: 'bold', icon: Icons.bold, command: 'bold', tooltip: 'Bold (Ctrl+B)' },
            { name: 'italic', icon: Icons.italic, command: 'italic', tooltip: 'Italic (Ctrl+I)' },
            { name: 'underline', icon: Icons.underline, command: 'underline', tooltip: 'Underline (Ctrl+U)' },
            { name: 'strikeThrough', icon: Icons.strike, command: 'strikeThrough', tooltip: 'Strikethrough' }
        ]);
        
        // Group 3: Headings (Select)
        this.createSelectGroup('formatBlock', [
            { value: 'P', label: 'Paragraph' },
            { value: 'H1', label: 'Heading 1' },
            { value: 'H2', label: 'Heading 2' },
            { value: 'H3', label: 'Heading 3' },
            { value: 'H4', label: 'Heading 4' },
            { value: 'H5', label: 'Heading 5' },
            { value: 'H6', label: 'Heading 6' }
        ], 'P');

        // Group 4: Alignment
        this.createGroup([
            { name: 'justifyLeft', icon: Icons.alignLeft, command: 'justifyLeft', tooltip: 'Align Left' },
            { name: 'justifyCenter', icon: Icons.alignCenter, command: 'justifyCenter', tooltip: 'Align Center' },
            { name: 'justifyRight', icon: Icons.alignRight, command: 'justifyRight', tooltip: 'Align Right' },
            { name: 'justifyFull', icon: Icons.alignJustify, command: 'justifyFull', tooltip: 'Justify' }
        ]);

        // Group 5: Lists
        this.createGroup([
            { name: 'insertUnorderedList', icon: Icons.listUl, command: 'insertUnorderedList', tooltip: 'Bullet List' },
            { name: 'insertOrderedList', icon: Icons.listOl, command: 'insertOrderedList', tooltip: 'Numbered List' }
        ]);

        // Group 6: Inserts
        this.createGroup([
            { name: 'createLink', icon: Icons.link, command: 'createLink', tooltip: 'Insert Link' },
            { name: 'insertImage', icon: Icons.image, command: 'insertImage', tooltip: 'Insert Image' },
            { name: 'insertTable', icon: Icons.table, command: 'insertTable', tooltip: 'Insert Table' },
            { name: 'insertHorizontalRule', icon: Icons.horizontalRule, command: 'insertHorizontalRule', tooltip: 'Horizontal Rule' },
            { name: 'insertCodeBlock', icon: Icons.code, command: 'insertCodeBlock', tooltip: 'Code Block' }
        ]);
        
        // Group 7: Actions
        this.createGroup([
            { name: 'exportHTML', icon: Icons.export, command: 'exportHTML', tooltip: 'Export HTML' },
            { name: 'print', icon: Icons.print, command: 'print', tooltip: 'Print / Export PDF' },
            { name: 'viewHtml', icon: Icons.viewHtml, command: 'viewHtml', tooltip: 'View Source Code' },
            { name: 'fullscreen', icon: Icons.fullscreen, command: 'fullscreen', tooltip: 'Fullscreen' }
        ]);
    }

    createGroup(buttons) {
        const groupEl = createElement('div', 'iw-toolbar-group');
        
        buttons.forEach(btnConfig => {
            const btn = createElement('button', 'iw-toolbar-btn', {
                title: btnConfig.tooltip,
                'data-command': btnConfig.command,
                type: 'button'
            });
            btn.innerHTML = btnConfig.icon;
            
            btn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                if (btnConfig.command === 'exportHTML') {
                    this.editor.exporter.downloadAutoThemeHTML();
                } else if (btnConfig.command === 'fullscreen') {
                    this.editor.toggleFullscreen();
                } else {
                    this.editor.commands.execute(btnConfig.command);
                }
            });

            this.buttons.set(btnConfig.command, btn);
            groupEl.appendChild(btn);
        });

        this.container.appendChild(groupEl);
    }
    
    createSelectGroup(command, options, defaultValue) {
        const groupEl = createElement('div', 'iw-toolbar-group');
        const select = createElement('select', 'iw-toolbar-select', {
            'data-command': command
        });
        
        options.forEach(opt => {
            const optionEl = createElement('option', '', { value: opt.value });
            optionEl.textContent = opt.label;
            if (opt.value === defaultValue) {
                optionEl.selected = true;
            }
            select.appendChild(optionEl);
        });
        
        select.addEventListener('change', (e) => {
            this.editor.commands.execute(command, select.value);
            // reset focus to editor
            this.editor.contentArea.focus();
        });
        
        this.buttons.set(command, select);
        groupEl.appendChild(select);
        this.container.appendChild(groupEl);
    }

    bindEvents() {
        this.editor.on('change', () => this.updateState());
        this.editor.on('selectionChange', () => this.updateState());
    }

    updateState() {
        // Update active states for format buttons
        ['bold', 'italic', 'underline', 'strikeThrough', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull', 'insertUnorderedList', 'insertOrderedList'].forEach(cmd => {
            const btn = this.buttons.get(cmd);
            if (btn) {
                if (this.editor.commands.queryState(cmd)) {
                    btn.classList.add('iw-active');
                } else {
                    btn.classList.remove('iw-active');
                }
            }
        });
        
        // Update select values (e.g., formatBlock)
        const formatSelect = this.buttons.get('formatBlock');
        if (formatSelect) {
            let val = this.editor.commands.queryState('formatBlock') || 'p';
            // queryState returns lowercase block name, or sometimes full element name
            formatSelect.value = val.toUpperCase();
        }
    }
    
    getContainer() {
        return this.container;
    }
}
