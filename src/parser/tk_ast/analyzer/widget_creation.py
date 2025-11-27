import ast
from typing import Dict, Any, Optional

from .extractors import extract_call_parameters, extract_parent_container
from .values import get_variable_name

def is_tkinter_widget_call(analyzer, call_node: ast.Call) -> bool:
    if not isinstance(call_node.func, ast.Attribute):
        return False

    module_name = None
    if isinstance(call_node.func.value, ast.Name):
        module_name = call_node.func.value.id
    elif isinstance(call_node.func.value, ast.Attribute):
        full = get_variable_name(call_node.func.value)
        parts = full.split('.')
        module_name = parts[-1]

    widget_type = call_node.func.attr

    if module_name in ['tk', 'tkinter'] or module_name in analyzer.imports.values():
        return widget_type in ['Label', 'Button', 'Text', 'Checkbutton', 'Radiobutton']
    if module_name in ['ttk'] or 'ttk' in analyzer.imports.values():
        return False
    return widget_type in ['Label', 'Button', 'Text', 'Checkbutton', 'Radiobutton']

def is_widget_creation(analyzer, node: ast.Assign) -> bool:
    if not isinstance(node.value, ast.Call):
        return False

    if isinstance(node.value.func, ast.Attribute):
        return is_tkinter_widget_call(analyzer, node.value)
    elif isinstance(node.value.func, ast.Name):
        return node.value.func.id in ['Label', 'Button', 'Text', 'Checkbutton']
    return False

def extract_widget_info(analyzer, node: ast.Assign) -> Optional[Dict[str, Any]]:
    if isinstance(node.targets[0], ast.Name):
        variable_name = node.targets[0].id
    elif isinstance(node.targets[0], ast.Attribute):
        if isinstance(node.targets[0].value, ast.Name) and node.targets[0].value.id == 'self':
            variable_name = node.targets[0].attr
        else:
            return None
    else:
        return None

    call_node = node.value

    if isinstance(call_node.func, ast.Attribute):
        widget_type = call_node.func.attr
        if isinstance(call_node.func.value, ast.Name):
            module_name = call_node.func.value.id
            if module_name in ['ttk'] or 'ttk' in analyzer.imports.values():
                return None
    elif isinstance(call_node.func, ast.Name):
        widget_type = call_node.func.id
    else:
        return None

    params = extract_call_parameters(analyzer, call_node)
    parent = extract_parent_container(analyzer, call_node)

    return {
        'variable_name': variable_name,
        'type': widget_type,
        'params': params,
        'parent': parent,
        'placement': None,
        'class_context': analyzer.current_class,
        'method_context': analyzer.current_method,
    }

def analyze_widget_creation_commands(analyzer, node: ast.Assign):
    if not is_widget_creation(analyzer, node):
        return

    call_node = node.value

    for keyword in call_node.keywords:
        if keyword.arg == 'command':
            if isinstance(node.targets[0], ast.Name):
                widget_name = node.targets[0].id
            elif isinstance(node.targets[0], ast.Attribute):
                widget_name = node.targets[0].attr
            else:
                continue

            callback_info = analyzer.analyze_callback(keyword.value)
            analyzer.command_callbacks.append({
                'widget': widget_name,
                'command': callback_info,
                'class_context': analyzer.current_class,
                'method_context': analyzer.current_method,
                'created_at_creation': True,
            })
