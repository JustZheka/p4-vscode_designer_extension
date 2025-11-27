import { DesignData, WidgetData, Event } from '../generator/types';
import { getDefaultWidth, getDefaultHeight } from './utils';

export function convertASTResultToDesignData(
    astResult: any
): DesignData | null {
    if (!astResult || !astResult.widgets || astResult.widgets.length === 0) {
        return null;
    }

    const widgets: WidgetData[] = [];
    let formTitle =
        (astResult.window && astResult.window.title) ||
        astResult.title ||
        'Parsed App';
    let formWidth =
        (astResult.window && astResult.window.width) || astResult.width || 800;
    let formHeight =
        (astResult.window && astResult.window.height) ||
        astResult.height ||
        600;

    let counter = 0;
    const allowedTypes = new Set([
        'Label',
        'Button',
        'Text',
        'Checkbutton',
        'Radiobutton',
    ]);
    for (const w of astResult.widgets) {
        counter++;
        const type = w.type || 'Widget';
        if (!allowedTypes.has(type)) {
            continue;
        }
        const place = w.placement || {};
        const x = place.x !== undefined ? place.x : w.x !== undefined ? w.x : 0;
        const y = place.y !== undefined ? place.y : w.y !== undefined ? w.y : 0;
        const p = (w.properties || w.params || {}) as any;
        const width =
            place.width !== undefined
                ? place.width
                : w.width !== undefined
                  ? w.width
                  : p.width !== undefined
                    ? p.width
                    : getDefaultWidth(type);
        const height =
            place.height !== undefined
                ? place.height
                : w.height !== undefined
                  ? w.height
                  : p.height !== undefined
                    ? p.height
                    : getDefaultHeight(type);
        const id = w.variable_name || `ast_widget_${counter}`;
        const widget: WidgetData = {
            id,
            type,
            x,
            y,
            width,
            height,
            properties: extractWidgetPropertiesFromAST(w),
        };
        widgets.push(widget);
    }

    const events: Event[] = [];
    if (astResult.command_callbacks) {
        for (const callback of astResult.command_callbacks) {
            const rawName = callback.command?.name;
            const cleanName = rawName
                ? String(rawName).replace(/^self\./, '')
                : `on_${callback.widget}_command`;
            events.push({
                widget: callback.widget,
                type: 'command',
                name: cleanName,
                code: callback.command?.lambda_body || '',
            });
        }
    }
    if (astResult.bind_events) {
        for (const bindEvent of astResult.bind_events) {
            const rawName = bindEvent.callback?.name;
            const cleanName = rawName
                ? String(rawName).replace(/^self\./, '')
                : `on_${bindEvent.widget}_${String(bindEvent.event).replace(/[<>]/g, '').replace(/-/g, '_')}`;
            events.push({
                widget: bindEvent.widget,
                type: bindEvent.event,
                name: cleanName,
                code: bindEvent.callback?.lambda_body || '',
            });
        }
    }

    const keptIds = new Set(widgets.map((w) => w.id));
    const filteredEvents = events.filter((e) => keptIds.has(e.widget));

    const result: DesignData = {
        form: {
            title: formTitle,
            size: { width: formWidth, height: formHeight },
        },
        widgets,
        events: filteredEvents.length ? filteredEvents : [],
    };
    return result;
}

function extractWidgetPropertiesFromAST(w: any): any {
    const props: any = {};
    if (!w) return props;
    const p = w.properties || w.params || {};
    if (p.text) props.text = p.text;
    if (p.command) props.command = p.command;
    if (p.variable) props.variable = p.variable;
    if (p.orient) props.orient = p.orient;
    if (p.from_ !== undefined) props.from_ = p.from_;
    if (p.to !== undefined) props.to = p.to;
    if (p.width !== undefined) props.width = p.width;
    if (p.height !== undefined) props.height = p.height;
    return props;
}
