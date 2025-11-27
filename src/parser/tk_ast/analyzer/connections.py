from typing import Dict, Any, List

from .events import is_interactive_widget

def create_widget_handler_connections(analyzer, widgets: List[Dict[str, Any]]) -> Dict[str, Any]:
    connections: Dict[str, Any] = {
        'widgets_with_commands': [],
        'widgets_with_bind_events': [],
        'handler_methods': [],
        'lambda_handlers': [],
        'unused_handlers': [],
        'connection_summary': {},
    }

    widget_dict = {w['variable_name']: w for w in widgets}

    for callback in analyzer.command_callbacks:
        widget_name = callback['widget']
        if widget_name in widget_dict:
            connections['widgets_with_commands'].append({
                'widget': widget_name,
                'widget_type': widget_dict[widget_name]['type'],
                'handler': callback['command'],
                'context': {
                    'class': callback['class_context'],
                    'method': callback['method_context'],
                },
            })

    for bind_event in analyzer.bind_events:
        widget_name = bind_event['widget']
        if widget_name in widget_dict:
            connections['widgets_with_bind_events'].append({
                'widget': widget_name,
                'widget_type': widget_dict[widget_name]['type'],
                'event': bind_event['event'],
                'handler': bind_event['callback'],
                'context': {
                    'class': bind_event['class_context'],
                    'method': bind_event['method_context'],
                },
            })

    all_handlers = set()
    for callback in analyzer.command_callbacks:
        if callback['command']['name']:
            all_handlers.add(callback['command']['name'])
    for bind_event in analyzer.bind_events:
        if bind_event['callback']['name']:
            all_handlers.add(bind_event['callback']['name'])

    for handler_name in all_handlers:
        if handler_name and not handler_name.startswith('lambda'):
            handler_info = {
                'name': handler_name,
                'type': 'method',
                'used_by': [],
            }
            for callback in analyzer.command_callbacks:
                if callback['command']['name'] == handler_name:
                    handler_info['used_by'].append({
                        'widget': callback['widget'],
                        'type': 'command',
                    })
            for bind_event in analyzer.bind_events:
                if bind_event['callback']['name'] == handler_name:
                    handler_info['used_by'].append({
                        'widget': bind_event['widget'],
                        'type': 'bind',
                        'event': bind_event['event'],
                    })
            connections['handler_methods'].append(handler_info)

    lambda_count = 0
    for callback in analyzer.command_callbacks:
        if callback['command']['is_lambda']:
            lambda_count += 1
            connections['lambda_handlers'].append({
                'widget': callback['widget'],
                'complexity': callback['command']['complexity'],
                'body': callback['command']['lambda_body'],
            })

    connections['connection_summary'] = {
        'total_widgets': len(widgets),
        'widgets_with_commands': len(connections['widgets_with_commands']),
        'widgets_with_bind_events': len(connections['widgets_with_bind_events']),
        'total_handlers': len(connections['handler_methods']),
        'lambda_handlers': lambda_count,
        'interactive_widgets': len([w for w in widgets if is_interactive_widget(w['type'])]),
    }

    return connections