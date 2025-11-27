import { DesignData, Event, WidgetData } from './types';

export function generateEventHandlers(
    designData: DesignData,
    indentDef: (text: string) => string,
    indentBody: (text: string) => string
): string[] {
    const lines: string[] = [];

    if (designData.events && designData.events.length > 0) {
        designData.events.forEach((event: Event) => {
            const handlerName = event.name;
            const isBindEvent =
                event.type.startsWith('<') && event.type.endsWith('>');

            let hasCode = false;
            const widget = (designData.widgets || []).find(
                (w) => w.id === event.widget
            );
            if (isBindEvent) {
                lines.push(indentDef(`def ${handlerName}(self, event):`));
            } else {
                lines.push(indentDef(`def ${handlerName}(self):`));
            }

            const codeLines = (event.code || '').split('\n');
            for (const line of codeLines) {
                if (line.trim()) {
                    lines.push(indentBody(line));
                    hasCode = true;
                }
            }

            if (!hasCode) {
                lines.push(indentBody('pass'));
            }
        });
    }

    return lines;
}

export function getWidgetEventBindings(
    designData: DesignData | null,
    widget: WidgetData,
    varName: string,
    indentLine: (text: string) => string
): string[] {
    const lines: string[] = [];

    if (designData && designData.events) {
        const widgetEvents = designData.events.filter(
            (event) => event.widget === widget.id
        );

        widgetEvents.forEach((event) => {
            if (event.type === 'command') {
                lines.push(
                    indentLine(
                        `self.${varName}.config(command=self.${event.name})`
                    )
                );
            } else {
                lines.push(
                    indentLine(
                        `self.${varName}.bind("${event.type}", self.${event.name})`
                    )
                );
            }
        });
    }

    return lines;
}
