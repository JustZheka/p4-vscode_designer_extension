import { WidgetData } from './types';

export function escapeString(str: string): string {
    return str
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\n/g, '\\n');
}

export function getVariableName(
    widget: WidgetData,
    nameMap?: Map<string, string>
): string {
    if (nameMap && nameMap.has(widget.id)) {
        return nameMap.get(widget.id)!;
    }
    return widget.id.toLowerCase().replace(/[^a-z0-9_]/g, '_');
}

export function generateVariableNames(
    widgets: WidgetData[]
): Map<string, string> {
    const counts = new Map<string, number>();
    const names = new Map<string, string>();

    widgets.forEach((widget) => {
        let baseName = widget.type.toLowerCase();
        // Handle special cases or short forms if desired, e.g. 'button' -> 'btn'
        if (baseName === 'button') baseName = 'btn';
        if (baseName === 'checkbutton') baseName = 'chk';
        if (baseName === 'radiobutton') baseName = 'radio';
        if (baseName === 'label') baseName = 'lbl';
        

        const count = (counts.get(baseName) || 0) + 1;
        counts.set(baseName, count);
        names.set(widget.id, `${baseName}${count}`);
    });

    return names;
}

export function getWidgetTypeForGeneration(widgetType: string): string {
    return `tk.${widgetType}`;
}

export function indentText(level: number, text: string): string {
    return '    '.repeat(level) + text;
}
