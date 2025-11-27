import React, { createContext, useContext, useReducer, useMemo } from 'react';
import type { DesignData, Widget, WidgetType, EventBinding } from './types';

export interface AppState {
    vscode: { postMessage: (msg: any) => void };
    design: DesignData;
    selectedWidgetId: string | null;
    history: DesignData[];
    historyIndex: number;
}

type Action =
    | { type: 'init'; payload: DesignData }
    | { type: 'addWidget'; payload: { type: WidgetType; x: number; y: number } }
    | { type: 'selectWidget'; payload: { id: string | null } }
    | { type: 'updateWidget'; payload: { id: string; patch: Partial<Widget> } }
    | {
          type: 'updateProps';
          payload: { id: string; properties: Record<string, any> };
      }
    | { type: 'deleteWidget'; payload: { id: string } }
    | { type: 'addEvent'; payload: EventBinding }
    | { type: 'removeEvent'; payload: { widget: string; type: string } }
    | { type: 'clear' }
    | { type: 'undo' }
    | { type: 'redo' }
    | {
          type: 'setForm';
          payload: {
              title?: string;
              size?: { width: number; height: number };
          };
      };

const AppStateContext = createContext<AppState | undefined>(undefined);
const AppDispatchContext = createContext<React.Dispatch<Action> | undefined>(
    undefined
);

function clone(data: DesignData): DesignData {
    return JSON.parse(JSON.stringify(data));
}

function reducer(state: AppState, action: Action): AppState {
    console.log('[State] Action:', action.type);
    switch (action.type) {
        case 'init': {
            const next = {
                ...state,
                design: action.payload,
                selectedWidgetId: null,
            };
            if (!next.design.events) next.design.events = [];
            console.log('[State] Init design widgets:', next.design.widgets.length);
            return pushHistory(next);
        }
        case 'addWidget': {
            const id = `widget_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const w: Widget = {
                id,
                type: action.payload.type,
                x: action.payload.x,
                y: action.payload.y,
                width: 120,
                height: 40,
                properties: { text: action.payload.type },
            };
            const design = clone(state.design);
            design.widgets.push(w);
            const next = { ...state, design, selectedWidgetId: id };
            console.log('[State] Added widget:', id, w.type);
            return pushHistory(next);
        }
        case 'selectWidget': {
            console.log('[State] Select widget:', action.payload.id);
            return { ...state, selectedWidgetId: action.payload.id };
        }
        case 'updateWidget': {
            const design = clone(state.design);
            const idx = design.widgets.findIndex(
                (w) => w.id === action.payload.id
            );
            if (idx >= 0) {
                design.widgets[idx] = {
                    ...design.widgets[idx],
                    ...action.payload.patch,
                };
            }
            const next = { ...state, design };
            console.log('[State] Updated widget:', action.payload.id);
            return pushHistory(next);
        }
        case 'updateProps': {
            const design = clone(state.design);
            const idx = design.widgets.findIndex(
                (w) => w.id === action.payload.id
            );
            if (idx >= 0) {
                design.widgets[idx] = {
                    ...design.widgets[idx],
                    properties: {
                        ...design.widgets[idx].properties,
                        ...action.payload.properties,
                    },
                };
            }
            const next = { ...state, design };
            console.log('[State] Updated properties for:', action.payload.id);
            return pushHistory(next);
        }
        case 'deleteWidget': {
            const design = clone(state.design);
            design.widgets = design.widgets.filter(
                (w) => w.id !== action.payload.id
            );
            if (!design.events) design.events = [];
            design.events = design.events.filter(
                (e) => e.widget !== action.payload.id
            );
            const next = { ...state, design, selectedWidgetId: null };
            console.log('[State] Deleted widget:', action.payload.id);
            return pushHistory(next);
        }
        case 'addEvent': {
            const design = clone(state.design);
            if (!design.events) design.events = [];
            const exists = design.events.find(
                (e) =>
                    e.widget === action.payload.widget &&
                    e.type === action.payload.type
            );
            if (!exists) {
                design.events.push(action.payload);
            }
            console.log('[State] Added event:', action.payload.type, 'for', action.payload.widget);
            return pushHistory({ ...state, design });
        }
        case 'removeEvent': {
            const design = clone(state.design);
            if (!design.events) design.events = [];
            design.events = design.events.filter(
                (e) =>
                    !(
                        e.widget === action.payload.widget &&
                        e.type === action.payload.type
                    )
            );
            console.log('[State] Removed event:', action.payload.type, 'for', action.payload.widget);
            return pushHistory({ ...state, design });
        }
        case 'clear': {
            const design: DesignData = {
                form: state.design.form,
                widgets: [],
                events: [],
            };
            console.log('[State] Cleared design');
            return pushHistory({ ...state, design, selectedWidgetId: null });
        }
        case 'undo': {
            if (state.historyIndex <= 0) return state;
            const idx = state.historyIndex - 1;
            console.log('[State] Undo to index:', idx);
            return {
                ...state,
                historyIndex: idx,
                design: clone(state.history[idx]),
            };
        }
        case 'redo': {
            if (state.historyIndex >= state.history.length - 1) return state;
            const idx = state.historyIndex + 1;
            console.log('[State] Redo to index:', idx);
            return {
                ...state,
                historyIndex: idx,
                design: clone(state.history[idx]),
            };
        }
        case 'setForm': {
            const design = clone(state.design);
            if (action.payload.title) design.form.title = action.payload.title;
            if (action.payload.size) design.form.size = action.payload.size;
            console.log('[State] Set form', action.payload);
            return pushHistory({ ...state, design });
        }
        default:
            return state;
    }
}

function pushHistory(next: AppState): AppState {
    const hist = next.history.slice(0, next.historyIndex + 1);
    hist.push(clone(next.design));
    console.log('[State] History length:', hist.length);
    return { ...next, history: hist, historyIndex: hist.length - 1 };
}

export function useAppState() {
    const ctx = useContext(AppStateContext);
    if (!ctx) throw new Error('useAppState must be used within AppProvider');
    return ctx;
}

export function useAppDispatch() {
    const ctx = useContext(AppDispatchContext);
    if (!ctx) throw new Error('useAppDispatch must be used within AppProvider');
    return ctx;
}

export function AppProvider({
    children,
    vscode,
}: {
    children: React.ReactNode;
    vscode: { postMessage: (msg: any) => void };
}) {
    const initialDesign: DesignData = useMemo(
        () => ({
            form: { title: 'My App', size: { width: 800, height: 600 } },
            widgets: [],
            events: [],
        }),
        []
    );
    const initial: AppState = {
        vscode,
        design: initialDesign,
        selectedWidgetId: null,
        history: [initialDesign],
        historyIndex: 0,
    };
    const [state, dispatch] = useReducer(reducer, initial);

    return (
        <AppStateContext.Provider value={state}>
            <AppDispatchContext.Provider value={dispatch}>
                {children}
            </AppDispatchContext.Provider>
        </AppStateContext.Provider>
    );
}
