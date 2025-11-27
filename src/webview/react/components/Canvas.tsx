import React, { useRef } from 'react';
import { useAppDispatch, useAppState } from '../state';
import type { WidgetType } from '../types';

export function Canvas() {
    const dispatch = useAppDispatch();
    const { design, selectedWidgetId } = useAppState();
    const containerRef = useRef<HTMLDivElement | null>(null);

    const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('text/plain') as WidgetType;
        const rect = containerRef.current?.getBoundingClientRect();
        const x = e.clientX - (rect?.left || 0);
        const y = e.clientY - (rect?.top || 0);
        console.log('[Canvas] Drop widget', type, 'at', x, y);
        if (type) dispatch({ type: 'addWidget', payload: { type, x, y } });
    };

    const onSelect = (id: string | null) => {
        console.log('[Canvas] Select widget', id);
        dispatch({ type: 'selectWidget', payload: { id } });
    };

    const onMouseDown = (e: React.MouseEvent<HTMLDivElement>, id: string) => {
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const w = design.widgets.find((w) => w.id === id);
        if (!w) return;
        const initX = w.x;
        const initY = w.y;
        console.log('[Canvas] Drag start', id, 'at', initX, initY);
        const onMove = (ev: MouseEvent) => {
            const dx = ev.clientX - startX;
            const dy = ev.clientY - startY;
            dispatch({
                type: 'updateWidget',
                payload: { id, patch: { x: initX + dx, y: initY + dy } },
            });
        };
        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            console.log('[Canvas] Drag end', id);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
    };

    return (
        <div className="canvas-container">
            <div
                id="designCanvas"
                className="design-canvas"
                ref={containerRef}
                onDragOver={onDragOver}
                onDrop={onDrop}
                onClick={() => onSelect(null)}
            >
                {design.widgets.length === 0 && (
                    <div className="canvas-placeholder">
                        <p>Drag widgets here to start designing</p>
                    </div>
                )}
                {design.widgets.map((w) => (
                    <div
                        key={w.id}
                        className={`canvas-widget widget-${w.type.toLowerCase()}${selectedWidgetId === w.id ? ' selected' : ''}`}
                        style={{
                            position: 'absolute',
                            left: w.x,
                            top: w.y,
                            width: w.width,
                            height: w.height,
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelect(w.id);
                        }}
                        onMouseDown={(e) => onMouseDown(e, w.id)}
                    >
                        <div className="widget-content">
                            {w.properties?.text || w.type}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
