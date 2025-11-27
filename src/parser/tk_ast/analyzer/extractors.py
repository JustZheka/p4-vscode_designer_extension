import ast
from typing import Dict, Any

from .values import extract_value, get_variable_name

def extract_call_parameters(analyzer, call_node: ast.Call) -> Dict[str, Any]:
    params: Dict[str, Any] = {}

    for i, arg in enumerate(call_node.args):
        if i == 0:
            continue
        params[f'arg_{i}'] = extract_value(arg)

    for keyword in call_node.keywords:
        if keyword.arg:
            params[keyword.arg] = extract_value(keyword.value)

    return params

def extract_parent_container(analyzer, call_node: ast.Call) -> str:
    if call_node.args and len(call_node.args) > 0:
        parent_arg = call_node.args[0]
        if isinstance(parent_arg, ast.Name):
            return parent_arg.id
        elif isinstance(parent_arg, ast.Attribute):
            return get_variable_name(parent_arg)

    return 'root'