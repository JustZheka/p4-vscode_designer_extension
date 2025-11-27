import * as vscode from 'vscode';
import * as path from 'path';
import { Uri } from 'vscode';

export class TkinterDesignerProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'tkinter-designer';
    public static _instance: TkinterDesignerProvider | undefined;
    private _view?: vscode.WebviewPanel;
    private _designData: any = {
        widgets: [],
        events: [],
        form: { title: 'My App', size: { width: 800, height: 600 } },
    };

    constructor(private readonly _extensionUri: vscode.Uri) {}

    public static createOrShow(extensionUri: vscode.Uri) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
        if (TkinterDesignerProvider._instance?._view) {
            console.log('[Webview] Revealing existing panel');
            TkinterDesignerProvider._instance._view.reveal(column);
            return TkinterDesignerProvider._instance;
        }

        console.log('[Webview] Creating new panel');
        const panel = vscode.window.createWebviewPanel(
            TkinterDesignerProvider.viewType,
            'Tkinter Designer',
            column || vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    extensionUri,
                    vscode.Uri.joinPath(extensionUri, 'media'),
                    vscode.Uri.joinPath(extensionUri, 'src', 'webview'),
                    vscode.Uri.joinPath(extensionUri, 'out', 'webview'),
                ],
            }
        );
        if (!TkinterDesignerProvider._instance) {
            TkinterDesignerProvider._instance = new TkinterDesignerProvider(
                extensionUri
            );
        }

        TkinterDesignerProvider._instance._view = panel;
        TkinterDesignerProvider._instance._setWebviewContent(panel.webview);
        TkinterDesignerProvider._instance._setupMessageHandling(panel.webview);

        panel.onDidDispose(() => {
            console.log('[Webview] Panel disposed');
            if (TkinterDesignerProvider._instance) {
                TkinterDesignerProvider._instance._view = undefined;
            }
        });

        return TkinterDesignerProvider._instance;
    }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        this._view = webviewView as any;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                this._extensionUri,
                vscode.Uri.joinPath(this._extensionUri, 'src', 'webview'),
                vscode.Uri.joinPath(this._extensionUri, 'out', 'webview'),
                vscode.Uri.joinPath(this._extensionUri, 'media'),
            ],
        };

        this._setWebviewContent(webviewView.webview);
        this._setupMessageHandling(webviewView.webview);
    }

    private _setWebviewContent(webview: vscode.Webview) {
        webview.html = this._getHtmlForWebview(webview);
    }

    private _setupMessageHandling(webview: vscode.Webview) {
        webview.onDidReceiveMessage((message) => {
            console.log('[Webview] Message:', message.type);
            switch (message.type) {
                case 'designUpdated':
                    this._designData = message.data;
                    break;
                case 'getDesignData':
                    webview.postMessage({
                        type: 'designData',
                        data: this._designData,
                    });
                    break;
                case 'webviewReady':
                    if (
                        this._designData &&
                        this._designData.widgets &&
                        this._designData.widgets.length > 0
                    ) {
                        webview.postMessage({
                            type: 'loadDesign',
                            data: this._designData,
                        });
                        console.log('[Webview] Sent loadDesign');
                    }
                    break;
                case 'generateCode':
                    console.log('[Webview] Generating code from webview');
                    this.handleGenerateCode(message.data);
                    break;
                case 'showInfo':
                    vscode.window.showInformationMessage(message.text);
                    break;
                case 'showError':
                    vscode.window.showErrorMessage(message.text);
                    break;
            }
        }, undefined);
    }

    public async getDesignData(): Promise<any> {
        return this._designData;
    }

    public loadDesignData(data: any): void {
        this._designData = data;
        if (this._view) {
            const webview = (this._view as any).webview || this._view;
            webview.postMessage({
                type: 'loadDesign',
                data: this._designData,
            });
            console.log('[Webview] loadDesign posted');
        } else {
        }
    }

    private async handleGenerateCode(designData: any): Promise<void> {
        try {
            console.log('[GenerateCode] Start');
            const { CodeGenerator } = await import(
                '../generator/CodeGenerator'
            );
            const generator = new CodeGenerator();
            const pythonCode = generator.generateTkinterCode(designData);

            const activeEditor = vscode.window.activeTextEditor;
            if (activeEditor && activeEditor.document.languageId === 'python') {
                console.log('[GenerateCode] Writing into active editor');
                const doc = activeEditor.document;
                const start = new vscode.Position(0, 0);
                const end = doc.lineCount
                    ? doc.lineAt(doc.lineCount - 1).range.end
                    : start;
                const fullRange = new vscode.Range(start, end);
                await activeEditor.edit((editBuilder) => {
                    editBuilder.replace(fullRange, pythonCode);
                });
                await doc.save();
                vscode.window.showInformationMessage(
                    'Python code generated into the active file'
                );
            } else {
                console.log('[GenerateCode] Creating new file');
                const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
                if (!workspaceFolder) {
                    vscode.window.showErrorMessage(
                        'No workspace folder is open. Please open a folder first.'
                    );
                    return;
                }
                const fileName = `app_${Date.now()}.py`;
                const filePath = path.join(
                    workspaceFolder.uri.fsPath,
                    fileName
                );
                const fileUri = Uri.file(filePath);
                const encoder = new TextEncoder();
                const fileBytes = encoder.encode(pythonCode);
                await vscode.workspace.fs.writeFile(fileUri, fileBytes);

                const doc = await vscode.workspace.openTextDocument(fileUri);
                await vscode.window.showTextDocument(doc, {
                    preview: false,
                });
                vscode.window.showInformationMessage(
                    `Python file created: ${fileName}`
                );
            }
            console.log('[GenerateCode] Done');
        } catch (error) {
            console.error('[GenerateCode] Error:', error);
            vscode.window.showErrorMessage(`Error generating code: ${error}`);
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview): string {
        const styleUri = webview.asWebviewUri(
            vscode.Uri.joinPath(
                this._extensionUri,
                'src',
                'webview',
                'style.css'
            )
        );
        const reactBundleUri = webview.asWebviewUri(
            vscode.Uri.joinPath(
                this._extensionUri,
                'out',
                'webview',
                'react-webview.js'
            )
        );
        const csp = `default-src 'none'; img-src ${webview.cspSource} https:; style-src ${webview.cspSource} 'unsafe-inline'; script-src ${webview.cspSource};`;

        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <meta http-equiv="Content-Security-Policy" content="${csp}">
            <link href="${styleUri}" rel="stylesheet">
            <title>Tkinter Designer</title>
        </head>
        <body>
            <div id="root"></div>
            <script src="${reactBundleUri}"></script>
        </body>
        </html>`;
    }
}
