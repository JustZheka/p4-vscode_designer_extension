import React from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from './state';
import { App } from './App';

declare global {
    interface Window {
        acquireVsCodeApi?: () => { postMessage: (msg: any) => void };
    }
}

const vscode =
    typeof window.acquireVsCodeApi === 'function'
        ? window.acquireVsCodeApi()
        : { postMessage: (msg: any) => console.log('[Webview message]', msg) };

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(
        <AppProvider vscode={vscode}>
            <App />
        </AppProvider>
    );
}
