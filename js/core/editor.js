import { Toolbar } from '../toolbar/toolbar.js';
import { CommandManager } from '../commands/command-manager.js';
import { Exporter } from '../export/exporter.js';
import { createElement } from '../utils/dom.js';

export class InfinityWriter {
    constructor(containerElement, options = {}) {
        this.container = typeof containerElement === 'string' 
            ? document.querySelector(containerElement) 
            : containerElement;
            
        this.options = Object.assign({
            placeholder: 'Start writing your infinity masterpiece...',
            theme: 'auto', // light, dark, auto
        }, options);
        
        this.callbacks = {};
        
        this.init();
    }

    init() {
        // Setup classes
        this.container.classList.add('infinity-writer-container', 'iw-wrapper');
        if (this.options.theme === 'auto') {
            this.container.classList.add('iw-theme-auto');
        } else if (this.options.theme === 'dark') {
            this.container.classList.add('iw-theme-dark');
        } else {
            this.container.classList.add('iw-theme-light');
        }

        // Initialize sub-modules
        this.commands = new CommandManager(this);
        this.exporter = new Exporter(this);
        
        // Build DOM
        this.toolbar = new Toolbar(this);
        this.container.appendChild(this.toolbar.getContainer());
        
        this.editorContainer = createElement('div', 'iw-editor-container');
        this.contentArea = createElement('div', 'iw-editor', {
            contenteditable: 'true',
            'data-placeholder': this.options.placeholder
        });
        
        this.editorContainer.appendChild(this.contentArea);
        this.container.appendChild(this.editorContainer);
        
        // Bind Core Events
        this.bindEvents();
    }

    bindEvents() {
        this.contentArea.addEventListener('input', () => this.triggerChange());
        this.contentArea.addEventListener('keyup', (e) => this.handleKeyup(e));
        this.contentArea.addEventListener('mouseup', () => this.triggerSelectionChange());
        this.contentArea.addEventListener('keydown', (e) => this.handleKeydown(e));
        
        // Ensure paragraphs are created instead of divs on enter
        document.execCommand('defaultParagraphSeparator', false, 'p');
    }
    
    handleKeyup(e) {
        this.triggerSelectionChange();
    }
    
    handleKeydown(e) {
        // Handle shortcuts
        if (e.ctrlKey || e.metaKey) {
            switch (e.key.toLowerCase()) {
                case 'b':
                    e.preventDefault();
                    this.commands.execute('bold');
                    break;
                case 'i':
                    e.preventDefault();
                    this.commands.execute('italic');
                    break;
                case 'u':
                    e.preventDefault();
                    this.commands.execute('underline');
                    break;
                // Add more shortcuts as defined in spec
            }
        }
    }

    on(event, callback) {
        if (!this.callbacks[event]) {
            this.callbacks[event] = [];
        }
        this.callbacks[event].push(callback);
    }

    trigger(event, data) {
        if (this.callbacks[event]) {
            this.callbacks[event].forEach(cb => cb(data));
        }
    }
    
    triggerChange() {
        this.trigger('change', this.contentArea.innerHTML);
    }
    
    triggerSelectionChange() {
        this.trigger('selectionChange', window.getSelection());
    }

    toggleFullscreen() {
        this.container.classList.toggle('iw-fullscreen');
        if (this.container.classList.contains('iw-fullscreen')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }
    
    getHTML() {
        return this.exporter.getCleanHTML();
    }
    
    setHTML(html) {
        this.contentArea.innerHTML = html;
        this.triggerChange();
    }
}
