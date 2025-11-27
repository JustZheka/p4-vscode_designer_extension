import React from 'react';
import { useAppDispatch } from '../state';
import type { WidgetType } from '../types';

const WIDGETS: WidgetType[] = [
    'Label',
    'Button',
    'Text',
    'Checkbutton',
    'Radiobutton',
];

export function Palette() {
    const onDragStart = (
        e: React.DragEvent<HTMLDivElement>,
        type: WidgetType
    ) => {
        console.log('[Palette] Drag start', type);
        e.dataTransfer.setData('text/plain', type);
    };
    return (
        <div className="widget-palette">
            {WIDGETS.map((type) => (
                <div
                    key={type}
                    className="widget-item"
                    draggable
                    onDragStart={(e) => onDragStart(e, type)}
                    data-widget-type={type}
                >
                    <span className="widget-icon">🧩</span>
                    <span>{type}</span>
                </div>
            ))}
        </div>
    );
}
