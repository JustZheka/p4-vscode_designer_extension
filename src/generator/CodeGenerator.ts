import { DesignData, WidgetData } from './types';
import {
    getVariableName,
    generateVariableNames,
    getWidgetTypeForGeneration,
    indentText,
} from './utils';
import {
    getWidgetParameters,
    getPlaceParameters,
    generateWidgetContent,
} from './widgetHelpers';
import { generateEventHandlers, getWidgetEventBindings } from './eventHelpers';

export class CodeGenerator {
    private indentLevel = 0;
    private designData: DesignData | null = null;

    public generateTkinterCode(designData: DesignData): string {
        this.designData = designData;
        console.log('[Generator] Start, widgets:', designData.widgets.length, 'events:', designData.events?.length || 0);
        const lines: string[] = [];
        const nameMap = generateVariableNames(designData.widgets);

        lines.push('import tkinter as tk');
        lines.push('');

        lines.push('class Application:');
        this.indentLevel = 1;

        lines.push(this.indent('def __init__(self):'));
        this.indentLevel = 2;
        lines.push(this.indent('self.root = tk.Tk()'));
        lines.push(this.indent(`self.root.title("${designData.form.title}")`));
        lines.push(
            this.indent(
                `self.root.geometry("${designData.form.size.width}x${designData.form.size.height}")`
            )
        );
        lines.push(this.indent('self.create_widgets()'));
        lines.push('');

        this.indentLevel = 1;
        lines.push(this.indent('def create_widgets(self):'));
        this.indentLevel = 2;

        designData.widgets.forEach((widget) => {
            console.log('[Generator] Widget:', widget.id, widget.type);
            lines.push(...this.generateWidgetCode(widget, nameMap));
            lines.push('');
        });

        this.indentLevel = 1;
        lines.push(this.indent('def run(self):'));
        this.indentLevel = 2;
        lines.push(this.indent('self.root.mainloop()'));
        lines.push('');

        const hasEvents = designData.events && designData.events.length > 0;

        if (hasEvents) {
            console.log('[Generator] Generating event handlers');
            lines.push(
                ...generateEventHandlers(
                    designData,
                    (text) => indentText(1, text),
                    (text) => indentText(2, text)
                )
            );
        }

        this.indentLevel = 0;
        lines.push('if __name__ == "__main__":');
        this.indentLevel = 1;
        lines.push(this.indent('app = Application()'));
        lines.push(this.indent('app.run()'));

        return lines.join('\n');
    }

    private generateWidgetCode(
        widget: WidgetData,
        nameMap: Map<string, string>
    ): string[] {
        const lines: string[] = [];
        const varName = getVariableName(widget, nameMap);

        const widgetType = getWidgetTypeForGeneration(widget.type);
        lines.push(
            this.indent(
                `self.${varName} = ${widgetType}(self.root${getWidgetParameters(widget)})`
            )
        );

        const placeParams = getPlaceParameters(widget);
        lines.push(this.indent(`self.${varName}.place(${placeParams})`));

        const contentLines = generateWidgetContent(widget, varName);
        contentLines.forEach((line) => lines.push(this.indent(line)));

        lines.push(
            ...getWidgetEventBindings(
                this.designData,
                widget,
                varName,
                (text) => this.indent(text)
            )
        );

        return lines;
    }

    private indent(text: string): string {
        return indentText(this.indentLevel, text);
    }
}
