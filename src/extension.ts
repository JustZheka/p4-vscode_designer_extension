import * as vscode from 'vscode';
import * as path from 'path';
import { CodeGenerator } from './generator/CodeGenerator';
import { CodeParser } from './parser/CodeParser';
import { TkinterDesignerProvider } from './webview/TkinterDesignerProvider';

export function activate(context: vscode.ExtensionContext) {
    const provider = new TkinterDesignerProvider(context.extensionUri);

    TkinterDesignerProvider._instance = provider;

    const openDesignerCommand = vscode.commands.registerCommand(
        'tkinter-designer.openDesigner',
        () => {
            TkinterDesignerProvider.createOrShow(context.extensionUri);
        }
    );

    const generateCodeCommand = vscode.commands.registerCommand(
        'tkinter-designer.generateCode',
        async () => {
            console.log('[GenerateCode] Command invoked');
            const generator = new CodeGenerator();
            const designData = await provider.getDesignData();
            if (
                !designData ||
                !designData.widgets ||
                designData.widgets.length === 0
            ) {
                console.log('[GenerateCode] No design data');
                vscode.window.showWarningMessage(
                    'No design data found. Please open the designer and create some widgets first.'
                );
                return;
            }

            const pythonCode = generator.generateTkinterCode(designData);
            const activeEditor = vscode.window.activeTextEditor;

            if (activeEditor && activeEditor.document.languageId === 'python') {
                console.log('[GenerateCode] Writing into active Python file');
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
                console.log('[GenerateCode] Creating new Python file');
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
                const fileUri = vscode.Uri.file(filePath);
                const encoder = new TextEncoder();
                const fileBytes = encoder.encode(pythonCode);
                await vscode.workspace.fs.writeFile(fileUri, fileBytes);
                const doc = await vscode.workspace.openTextDocument(fileUri);
                await vscode.window.showTextDocument(doc, { preview: false });
                vscode.window.showInformationMessage(
                    `Python file created: ${fileName}`
                );
            }
            console.log('[GenerateCode] Done');
        }
    );

    const parseCodeCommand = vscode.commands.registerCommand(
        'tkinter-designer.parseCode',
        async () => {
            console.log('[ParseCode] Command invoked');
            const activeEditor = vscode.window.activeTextEditor;

            if (activeEditor && activeEditor.document.languageId === 'python') {
                const parser = new CodeParser();
                const code = activeEditor.document.getText();
                console.log('[ParseCode] Code length:', code.length);

                try {
                    const designData = await parser.parseCodeToDesign(code);
                    if (
                        designData &&
                        designData.widgets &&
                        designData.widgets.length > 0
                    ) {
                        console.log('[ParseCode] Widgets found:', designData.widgets.length);
                        const designerInstance =
                            TkinterDesignerProvider.createOrShow(
                                context.extensionUri
                            );
                        if (designerInstance) {
                            designerInstance.loadDesignData(designData);
                        } else {
                        }

                        vscode.window.showInformationMessage(
                            `Code parsed successfully! Found ${designData.widgets.length} widgets.`
                        );
                    } else {
                        console.log('[ParseCode] No widgets found');
                        vscode.window.showWarningMessage(
                            'No tkinter widgets found in the code. Make sure your code contains tkinter widget creation statements like tk.Label(), tk.Button(), etc.'
                        );
                    }
                } catch (error) {
                    console.error('[ParseCode] Error:', error);
                    vscode.window.showErrorMessage(
                        `Error parsing code: ${error}`
                    );
                }
            } else {
                console.log('[ParseCode] No active Python editor');
                vscode.window.showErrorMessage(
                    'Please open a Python file with tkinter code'
                );
            }
        }
    );

    context.subscriptions.push(
        openDesignerCommand,
        generateCodeCommand,
        parseCodeCommand
    );
}

export function deactivate() {}
