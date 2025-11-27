import { WidgetData } from './types';
import { escapeString } from './utils';

export function getWidgetParameters(widget: WidgetData): string {
    const params: string[] = [];
    const props = widget.properties;

    switch (widget.type) {
        case 'Label':
        case 'Button':
        case 'Checkbutton':
        case 'Radiobutton':
            if (props.text) {
                params.push(`text="${escapeString(props.text)}"`);
            }
            break;
        case 'Text':
            if (props.text) {
            }
            break;
    }

    if (widget.width) {
        if (widget.type === 'Text') {
            const charWidth = Math.floor(widget.width / 8);
            params.push(`width=${charWidth}`);
        } else {
            params.push(`width=${widget.width}`);
        }
    }

    if (widget.height && widget.type === 'Text') {
        if (widget.type === 'Text') {
            const lineHeight = Math.floor(widget.height / 20);
            params.push(`height=${lineHeight}`);
        }
    }

    return params.length > 0 ? ', ' + params.join(', ') : '';
}

export function getPlaceParameters(widget: WidgetData): string {
    const params = [`x=${widget.x}`, `y=${widget.y}`];

    if (widget.width) {
        params.push(`width=${widget.width}`);
    }
    if (widget.height) {
        params.push(`height=${widget.height}`);
    }

    return params.join(', ');
}

export function generateWidgetContent(
    widget: WidgetData,
    varName: string
): string[] {
    const lines: string[] = [];
    const props = widget.properties;

    switch (widget.type) {
        case 'Text':
            if (props.text) {
                lines.push(
                    `self.${varName}.insert(tk.END, "${escapeString(props.text)}")`
                );
            }
            break;
    }

    return lines;
}
