export interface Event {
    widget: string;
    type: string;
    name: string;
    code: string;
}

export interface WidgetData {
    id: string;
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
    properties: { [key: string]: any };
}

export interface DesignData {
    form: {
        title: string;
        size: {
            width: number;
            height: number;
        };
    };
    widgets: WidgetData[];
    events?: Event[];
}
