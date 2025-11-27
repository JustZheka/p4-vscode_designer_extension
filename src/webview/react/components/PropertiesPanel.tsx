import React from 'react';
import { useAppDispatch, useAppState } from '../state';

export function PropertiesPanel() {
    const dispatch = useAppDispatch();
    const { design, selectedWidgetId } = useAppState();
    const w = design.widgets.find((x) => x.id === selectedWidgetId);

    const update = (patch: Partial<typeof w>) => {
        if (!w) return;
        dispatch({
            type: 'updateWidget',
            payload: { id: w.id, patch: patch as any },
        });
    };
    const updateProp = (key: string, value: any) => {
        if (!w) return;
        dispatch({
            type: 'updateProps',
            payload: { id: w.id, properties: { [key]: value } },
        });
    };
    const onDelete = () => {
        if (!w) return;
        dispatch({ type: 'deleteWidget', payload: { id: w.id } });
    };

    return (
        <div className="properties-panel">
            <h3>Properties</h3>
            <div id="propertiesContent">
                {!w ? (
                    <p>Select a widget to edit properties</p>
                ) : (
                    <div className="properties-form">
                        <div className="property-row">
                            <label className="property-label">Type:</label>
                            <span>{w.type}</span>
                        </div>
                        <div className="property-row">
                            <label className="property-label">ID:</label>
                            <span>{w.id}</span>
                        </div>
                        <div className="property-row">
                            <label className="property-label">X:</label>
                            <input
                                className="property-input"
                                type="number"
                                value={w.x}
                                onChange={(e) =>
                                    update({ x: Number(e.target.value) })
                                }
                            />
                        </div>
                        <div className="property-row">
                            <label className="property-label">Y:</label>
                            <input
                                className="property-input"
                                type="number"
                                value={w.y}
                                onChange={(e) =>
                                    update({ y: Number(e.target.value) })
                                }
                            />
                        </div>
                        <div className="property-row">
                            <label className="property-label">Width:</label>
                            <input
                                className="property-input"
                                type="number"
                                value={w.width}
                                onChange={(e) =>
                                    update({ width: Number(e.target.value) })
                                }
                            />
                        </div>
                        <div className="property-row">
                            <label className="property-label">Height:</label>
                            <input
                                className="property-input"
                                type="number"
                                value={w.height}
                                onChange={(e) =>
                                    update({ height: Number(e.target.value) })
                                }
                            />
                        </div>
                        <div className="property-row">
                            <label className="property-label">Text:</label>
                            <input
                                className="property-input"
                                type="text"
                                value={w.properties?.text || ''}
                                onChange={(e) =>
                                    updateProp('text', e.target.value)
                                }
                            />
                        </div>
                        <div className="property-row">
                            <button
                                className="btn btn-danger"
                                onClick={onDelete}
                            >
                                Delete Widget
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
