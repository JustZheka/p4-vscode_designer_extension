export type WidgetType =
    | 'Label'
    | 'Button'
    | 'Text'
    | 'Checkbutton'
    | 'Radiobutton';

export interface Widget {
    id: string;
    type: WidgetType;
    x: number;
    y: number;
    width: number;
    height: number;
    properties: Record<string, any>;
}

export interface EventBinding {
    widget: string;
    type: string;
    name: string;
    code: string;
}

export interface DesignData {
    form: {
        title: string;
        size: { width: number; height: number };
    };
    widgets: Widget[];
    events: EventBinding[];
}
