import ast
from typing import Dict, Any

from .values import extract_value, get_variable_name, analyze_lambda_complexity, extract_lambda_body

def analyze_bind_event(analyzer, target_var: str, call_node: ast.Call):
    if len(call_node.args) < 2:
        return

    event_sequence = extract_value(call_node.args[0])
    callback = call_node.args[1]

    callback_info = analyze_callback(analyzer, callback)

    analyzer.bind_events.append({
        'widget': target_var,
        'event': event_sequence,
        'callback': callback_info,
        'class_context': analyzer.current_class,
        'method_context': analyzer.current_method,
    })

def analyze_config_command(analyzer, target_var: str, call_node: ast.Call):
    for keyword in call_node.keywords:
        if keyword.arg == 'command':
            callback_info = analyze_callback(analyzer, keyword.value)
            analyzer.command_callbacks.append({
                'widget': target_var,
                'command': callback_info,
                'class_context': analyzer.current_class,
                'method_context': analyzer.current_method,
            })

def analyze_callback(analyzer, callback_node: ast.AST) -> Dict[str, Any]:
    info: Dict[str, Any] = {
        'type': 'unknown',
        'name': None,
        'is_lambda': False,
        'lambda_body': None,
        'parameters': [],
        'arguments': [],
        'complexity': 'simple',
    }

    if isinstance(callback_node, ast.Name):
        info['type'] = 'function_reference'
        info['name'] = callback_node.id
    elif isinstance(callback_node, ast.Attribute):
        info['type'] = 'method_reference'
        info['name'] = get_variable_name(callback_node)
    elif isinstance(callback_node, ast.Lambda):
        info['type'] = 'lambda'
        info['is_lambda'] = True
        info['parameters'] = [arg.arg for arg in callback_node.args.args]
        if isinstance(callback_node.body, ast.Expr):
            info['lambda_body'] = extract_lambda_body(callback_node.body.value)
        else:
            info['lambda_body'] = extract_lambda_body(callback_node.body)
        info['complexity'] = analyze_lambda_complexity(callback_node)
    elif isinstance(callback_node, ast.Call):
        info['type'] = 'function_call'
        info['name'] = get_variable_name(callback_node.func)
        info['arguments'] = [extract_value(arg) for arg in callback_node.args]
    elif isinstance(callback_node, ast.ListComp):
        info['type'] = 'list_comprehension'
        info['complexity'] = 'complex'
    elif isinstance(callback_node, ast.DictComp):
        info['type'] = 'dict_comprehension'
        info['complexity'] = 'complex'

    return info

def is_interactive_widget(widget_type: str) -> bool:
    interactive_types = [
        'Button', 'Checkbutton', 'Radiobutton', 'Text',
    ]
    return widget_type in interactive_types
