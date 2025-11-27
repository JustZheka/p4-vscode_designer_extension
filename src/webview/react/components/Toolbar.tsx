import React, { useRef } from 'react';
import { useAppDispatch, useAppState } from '../state';

export function Toolbar() {
    const dispatch = useAppDispatch();
    const { vscode, design } = useAppState();
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const exportProject = () => {
        try {
            console.log('[Toolbar] Export project');
            const exportData = {
                version: '1.0',
                created: new Date().toISOString(),
                description: 'Tkinter Designer Project',
                data: design,
            };
            const jsonString = JSON.stringify(exportData, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tkinter-project-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            vscode.postMessage({
                type: 'showInfo',
                text: 'Project exported successfully!',
            });
        } catch (error: any) {
            console.error('Export error:', error);
            vscode.postMessage({
                type: 'showError',
                text: `Export failed: ${error.message}`,
            });
        }
    };

    const importProject = (e: React.ChangeEvent<HTMLInputElement>) => {
        console.log('[Toolbar] Import project');
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const jsonString = ev.target?.result as string;
                const obj = JSON.parse(jsonString);
                if (!obj || !obj.data)
                    throw new Error('Invalid project file format');
                dispatch({ type: 'init', payload: obj.data });
                vscode.postMessage({
                    type: 'showInfo',
                    text: 'Project imported successfully!',
                });
            } catch (error: any) {
                console.error('Import error:', error);
                vscode.postMessage({
                    type: 'showError',
                    text: `Import failed: ${error.message}`,
                });
            }
        };
        reader.onerror = () =>
            vscode.postMessage({
                type: 'showError',
                text: 'Failed to read file',
            });
        reader.readAsText(file);
        e.target.value = '';
    };

    const clearAll = () => {
        console.log('[Toolbar] Clear all');
        dispatch({ type: 'clear' });
        vscode.postMessage({
            type: 'showInfo',
            text: 'Canvas cleared successfully!',
        });
    };

    const generateCode = () => {
        console.log('[Toolbar] Generate code');
        if (design.widgets.length === 0) {
            vscode.postMessage({
                type: 'showError',
                text: 'No widgets to generate code for!',
            });
            return;
        }
        vscode.postMessage({
            type: 'showInfo',
            text: 'Generating Python code...',
        });
        vscode.postMessage({ type: 'generateCode', data: design });
    };

    return (
        <div className="toolbar">
            <input
                ref={fileInputRef}
                type="file"
                id="importFileInput"
                accept=".json"
                style={{ display: 'none' }}
                onChange={importProject}
            />
            <h2>Tkinter Visual Designer</h2>
            <div className="toolbar-buttons">
                <button
                    id="undoBtn"
                    className="btn btn-outline"
                    title="Undo (Ctrl+Z)"
                    onClick={() => dispatch({ type: 'undo' })}
                >
                    ↶ Undo
                </button>
                <button
                    id="redoBtn"
                    className="btn btn-outline"
                    title="Redo (Ctrl+Y)"
                    onClick={() => dispatch({ type: 'redo' })}
                >
                    ↷ Redo
                </button>
                <div className="toolbar-separator" />
                <button
                    id="exportBtn"
                    className="btn btn-outline"
                    title="Export project to JSON"
                    onClick={exportProject}
                >
                    📤 Export
                </button>
                <button
                    id="importBtn"
                    className="btn btn-outline"
                    title="Import project from JSON"
                    onClick={() => fileInputRef.current?.click()}
                >
                    📥 Import
                </button>
                <div className="toolbar-separator" />
                <button
                    id="generateBtn"
                    className="btn btn-primary"
                    onClick={generateCode}
                >
                    Generate Code
                </button>
                <button
                    id="clearBtn"
                    className="btn btn-secondary"
                    onClick={clearAll}
                >
                    Clear All
                </button>
            </div>
        </div>
    );
}
