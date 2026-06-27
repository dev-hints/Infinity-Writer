import { createElement } from '../utils/dom.js';

export class Dialog {
    constructor(title, fields, onSubmit) {
        this.title = title;
        this.fields = fields; // Array of field config objects
        this.onSubmit = onSubmit;
        this.overlay = null;
        this.dialog = null;
        
        this.build();
    }

    build() {
        this.overlay = createElement('div', 'iw-dialog-overlay');
        this.dialog = createElement('div', 'iw-dialog');
        
        // Header
        const header = createElement('div', 'iw-dialog-header');
        const titleEl = createElement('h3', 'iw-dialog-title');
        titleEl.textContent = this.title;
        const closeBtn = createElement('button', 'iw-dialog-close');
        closeBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
        closeBtn.addEventListener('click', () => this.close());
        
        header.appendChild(titleEl);
        header.appendChild(closeBtn);
        
        // Body
        const body = createElement('div', 'iw-dialog-body');
        const form = createElement('form');
        
        this.fields.forEach(field => {
            const group = createElement('div', 'iw-form-group');
            
            if (field.type === 'checkbox') {
                const label = createElement('label', 'iw-form-checkbox');
                const input = createElement('input', '', { type: 'checkbox', id: 'iw-dialog-' + field.name, name: field.name });
                if (field.checked) input.checked = true;
                
                label.appendChild(input);
                label.appendChild(document.createTextNode(' ' + field.label));
                group.appendChild(label);
            } else if (field.type === 'file') {
                const label = createElement('label', 'iw-form-label', { for: 'iw-dialog-' + field.name });
                label.textContent = field.label;
                const input = createElement('input', 'iw-form-file', { type: 'file', id: 'iw-dialog-' + field.name, name: field.name, accept: field.accept || 'image/*' });
                
                group.appendChild(label);
                group.appendChild(input);
            } else if (field.type === 'range') {
                const label = createElement('label', 'iw-form-label', { for: 'iw-dialog-' + field.name });
                label.textContent = field.label;
                const input = createElement('input', 'iw-form-range', { 
                    type: 'range', 
                    id: 'iw-dialog-' + field.name, 
                    name: field.name,
                    min: field.min || '0',
                    max: field.max || '100',
                    step: field.step || '1',
                    value: field.value || '50'
                });
                
                group.appendChild(label);
                group.appendChild(input);
            } else if (field.type === 'textarea') {
                const label = createElement('label', 'iw-form-label', { for: 'iw-dialog-' + field.name });
                label.textContent = field.label;
                const input = createElement('textarea', 'iw-form-input', { id: 'iw-dialog-' + field.name, name: field.name, rows: field.rows || '10' });
                if (field.value) input.value = field.value;
                if (field.readonly) input.setAttribute('readonly', 'true');
                
                group.appendChild(label);
                group.appendChild(input);
            } else {
                const label = createElement('label', 'iw-form-label', { for: 'iw-dialog-' + field.name });
                label.textContent = field.label;
                const input = createElement('input', 'iw-form-input', { type: field.type || 'text', id: 'iw-dialog-' + field.name, name: field.name });
                if (field.placeholder) input.placeholder = field.placeholder;
                if (field.value) input.value = field.value;
                
                group.appendChild(label);
                group.appendChild(input);
            }
            
            // Allow listening to changes on inputs
            if (field.onChange) {
                const input = group.querySelector('input');
                input.addEventListener('change', (e) => field.onChange(e, form));
            }
            
            form.appendChild(group);
        });
        
        body.appendChild(form);
        
        // Footer
        const footer = createElement('div', 'iw-dialog-footer');
        const cancelBtn = createElement('button', 'iw-btn iw-btn-secondary', { type: 'button' });
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => this.close());
        
        const submitBtn = createElement('button', 'iw-btn iw-btn-primary', { type: 'button' });
        submitBtn.textContent = 'Apply';
        submitBtn.addEventListener('click', () => {
            const formData = new FormData(form);
            const data = {};
            this.fields.forEach(f => {
                if (f.type === 'checkbox') {
                    data[f.name] = form.elements[f.name].checked;
                } else if (f.type === 'file') {
                    data[f.name] = form.elements[f.name].files[0];
                } else {
                    data[f.name] = formData.get(f.name);
                }
            });
            this.onSubmit(data);
            this.close();
        });
        
        footer.appendChild(cancelBtn);
        footer.appendChild(submitBtn);
        
        this.dialog.appendChild(header);
        this.dialog.appendChild(body);
        this.dialog.appendChild(footer);
        this.overlay.appendChild(this.dialog);
        
        document.body.appendChild(this.overlay);
    }

    open() {
        // slight delay to allow CSS transition
        setTimeout(() => {
            this.overlay.classList.add('iw-active');
            const firstInput = this.dialog.querySelector('input');
            if (firstInput) firstInput.focus();
        }, 10);
    }

    close() {
        this.overlay.classList.remove('iw-active');
        setTimeout(() => {
            if (this.overlay.parentNode) {
                this.overlay.parentNode.removeChild(this.overlay);
            }
        }, 200);
    }
}
