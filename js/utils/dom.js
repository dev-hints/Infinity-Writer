/**
 * Utility functions for DOM manipulation
 */

export function createElement(tag, className = '', attributes = {}) {
    const el = document.createElement(tag);
    if (className) {
        el.className = className;
    }
    for (const [key, value] of Object.entries(attributes)) {
        el.setAttribute(key, value);
    }
    return el;
}

export function wrapNode(node, wrapper) {
    node.parentNode.insertBefore(wrapper, node);
    wrapper.appendChild(node);
}

export function unwrapNode(wrapper) {
    const parent = wrapper.parentNode;
    while (wrapper.firstChild) {
        parent.insertBefore(wrapper.firstChild, wrapper);
    }
    parent.removeChild(wrapper);
}

export function getClosestBlockElement(node) {
    const blockTags = ['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'DIV', 'BLOCKQUOTE'];
    let current = node;
    while (current && current !== document.body) {
        if (current.nodeType === Node.ELEMENT_NODE && blockTags.includes(current.tagName)) {
            return current;
        }
        current = current.parentNode;
    }
    return null;
}
