import { DesignData, WidgetData, Event } from '../generator/types';
import { runPythonAst } from './pythonRunner';
import { convertASTResultToDesignData } from './astConverter';

export class CodeParser {
    public async parseCodeToDesign(
        pythonCode: string
    ): Promise<DesignData | null> {
        console.log(
            '[Parser] parseCodeToDesign start, code length:',
            pythonCode.length
        );
        const astRaw = await runPythonAst(pythonCode);
        const astDesign = convertASTResultToDesignData(astRaw);
        if (astDesign && astDesign.widgets && astDesign.widgets.length > 0) {
            console.log(
                '[Parser] AST parsed widgets:',
                astDesign.widgets.length
            );
            return astDesign;
        }
        console.log('[Parser] AST returned no widgets, using regex fallback');
        const regexDesign = this.parseWithRegexInline(pythonCode);
        console.log(
            '[Parser] Regex parsed widgets:',
            regexDesign?.widgets?.length || 0
        );
        return regexDesign;
    }

    private parseWithRegexInline(code: string): DesignData | null {
        const widgetRegex =
            /(self\.)?(\w+)\s*=\s*tk\.(Label|Button|Text|Checkbutton|Radiobutton)\s*\(([^)]*)\)/g;
        const placeRegex = /(self\.)?(\w+)\.place\s*\(([^)]*)\)/g;
        const titleRegex = /\.title\s*\(\s*(["'])(.*?)\1\s*\)/;
        const geometryRegex = /\.geometry\s*\(\s*(["'])(\d+)x(\d+)\1\s*\)/;

        const widgets: WidgetData[] = [];
        const widgetMap = new Map<string, WidgetData>();

        let formTitle = 'App';
        let formWidth = 800;
        let formHeight = 600;

        const tMatch = code.match(titleRegex);
        if (tMatch) formTitle = tMatch[2];
        const gMatch = code.match(geometryRegex);
        if (gMatch) {
            formWidth = parseInt(gMatch[2], 10) || 800;
            formHeight = parseInt(gMatch[3], 10) || 600;
        }

        let m: RegExpExecArray | null;
        while ((m = widgetRegex.exec(code)) !== null) {
            const varName = m[2];
            const type = m[3];
            const paramStr = m[4] || '';
            const id = varName;
            const w: WidgetData = {
                id,
                type,
                x: 0,
                y: 0,
                width: 100,
                height: 25,
                properties: {},
            };
            const textMatch = paramStr.match(/text\s*=\s*(["'])(.*?)\1/);
            if (textMatch) {
                w.properties.text = textMatch[2];
            }
            const widthMatch = paramStr.match(/width\s*=\s*(\d+)/);
            if (widthMatch) {
                const wv = parseInt(widthMatch[1], 10);
                if (!isNaN(wv)) w.width = wv;
            }
            const heightMatch = paramStr.match(/height\s*=\s*(\d+)/);
            if (heightMatch) {
                const hv = parseInt(heightMatch[1], 10);
                if (!isNaN(hv)) w.height = hv;
            }
            widgets.push(w);
            widgetMap.set(varName, w);
        }

        let p: RegExpExecArray | null;
        while ((p = placeRegex.exec(code)) !== null) {
            const varName = p[2];
            const params = p[3];
            const w = widgetMap.get(varName);
            if (!w) continue;
            const getNum = (key: string) => {
                const r = new RegExp(key + '\\s*[:=]\\s*(\d+)');
                const mm = params.match(r);
                return mm ? parseInt(mm[1], 10) : undefined;
            };
            const x = getNum('x');
            const y = getNum('y');
            const width = getNum('width');
            const height = getNum('height');
            if (typeof x === 'number') w.x = x;
            if (typeof y === 'number') w.y = y;
            if (typeof width === 'number') w.width = width;
            if (typeof height === 'number') w.height = height;
        }

        const events: Event[] = [];
        const configRegex =
            /(self\.)?(\w+)\.config\s*\(\s*command\s*=\s*(self\.)?(\w+)\s*\)/g;
        let c: RegExpExecArray | null;
        while ((c = configRegex.exec(code)) !== null) {
            const varName = c[2];
            const handler = c[4];
            if (widgetMap.has(varName)) {
                events.push({
                    widget: varName,
                    type: 'command',
                    name: handler,
                    code: '',
                });
            }
        }

        if (widgets.length === 0) {
            console.log('[Parser] Regex found 0 widgets');
            return null;
        }
        return {
            form: {
                title: formTitle,
                size: { width: formWidth, height: formHeight },
            },
            widgets,
            events,
        };
    }
}
