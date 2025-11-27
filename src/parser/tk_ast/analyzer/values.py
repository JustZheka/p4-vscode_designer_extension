import ast
from typing import Any

def get_variable_name(node: ast.AST) -> str:
    if isinstance(node, ast.Name):
        return node.id
    elif isinstance(node, ast.Attribute):
        if isinstance(node.value, ast.Name):
            return f"{node.value.id}.{node.attr}"
        else:
            return f"{get_variable_name(node.value)}.{node.attr}"
    else:
        return str(node)

def extract_value(node: ast.AST) -> Any:
    if isinstance(node, ast.Constant):
        return node.value
    elif isinstance(node, ast.Str):
        return node.s
    elif isinstance(node, ast.Num):
        return node.n
    elif isinstance(node, ast.Name):
        return f"${node.id}"
    elif isinstance(node, ast.Attribute):
        return f"${get_variable_name(node)}"
    elif isinstance(node, ast.List):
        return [extract_value(item) for item in node.elts]
    elif isinstance(node, ast.Tuple):
        return tuple(extract_value(item) for item in node.elts)
    else:
        return str(node)

def get_operator_symbol(op_node: ast.AST) -> str:
    operator_map = {
        ast.Add: '+',
        ast.Sub: '-',
        ast.Mult: '*',
        ast.Div: '/',
        ast.Mod: '%',
        ast.Pow: '**',
        ast.LShift: '<<',
        ast.RShift: '>>',
        ast.BitOr: '|',
        ast.BitXor: '^',
        ast.BitAnd: '&',
        ast.FloorDiv: '//',
        ast.Eq: '==',
        ast.NotEq: '!=',
        ast.Lt: '<',
        ast.LtE: '<=',
        ast.Gt: '>',
        ast.GtE: '>=',
        ast.Is: 'is',
        ast.IsNot: 'is not',
        ast.In: 'in',
        ast.NotIn: 'not in',
        ast.And: 'and',
        ast.Or: 'or',
        ast.Not: 'not',
        ast.UAdd: '+',
        ast.USub: '-',
        ast.Invert: '~',
    }
    return operator_map.get(type(op_node), str(op_node))

def analyze_lambda_complexity(lambda_node: ast.Lambda) -> str:
    body = lambda_node.body
    if isinstance(body, (ast.Constant, ast.Str, ast.Num)):
        return 'simple'
    elif isinstance(body, (ast.Name, ast.Attribute)):
        return 'simple'
    elif isinstance(body, (ast.Call, ast.BinOp, ast.Compare)):
        return 'medium'
    else:
        return 'complex'

def extract_lambda_body(body_node: ast.AST) -> str:
    if isinstance(body_node, ast.Constant):
        return str(body_node.value)
    elif isinstance(body_node, ast.Str):
        return f'"{body_node.s}"'
    elif isinstance(body_node, ast.Num):
        return str(body_node.n)
    elif isinstance(body_node, ast.Name):
        return body_node.id
    elif isinstance(body_node, ast.Attribute):
        return get_variable_name(body_node)
    elif isinstance(body_node, ast.Call):
        func_name = get_variable_name(body_node.func)
        args = [extract_lambda_body(arg) for arg in body_node.args]
        kwargs = [f"{kw.arg}={extract_lambda_body(kw.value)}" for kw in body_node.keywords if kw.arg]
        all_args = args + kwargs
        return f"{func_name}({', '.join(all_args)})"
    elif isinstance(body_node, ast.BinOp):
        left = extract_lambda_body(body_node.left)
        right = extract_lambda_body(body_node.right)
        op = get_operator_symbol(body_node.op)
        return f"({left} {op} {right})"
    elif isinstance(body_node, ast.Compare):
        left = extract_lambda_body(body_node.left)
        comparators = [extract_lambda_body(comp) for comp in body_node.comparators]
        ops = [get_operator_symbol(op) for op in body_node.ops]
        return f"({left} {' '.join([f'{op} {comp}' for op, comp in zip(ops, comparators)])})"
    elif isinstance(body_node, ast.BoolOp):
        op = get_operator_symbol(body_node.op)
        values = [extract_lambda_body(value) for value in body_node.values]
        return f"({f' {op} '.join(values)})"
    elif isinstance(body_node, ast.UnaryOp):
        op = get_operator_symbol(body_node.op)
        operand = extract_lambda_body(body_node.operand)
        return f"{op}{operand}"
    elif isinstance(body_node, ast.IfExp):
        test = extract_lambda_body(body_node.test)
        body = extract_lambda_body(body_node.body)
        orelse = extract_lambda_body(body_node.orelse)
        return f"({body} if {test} else {orelse})"
    elif isinstance(body_node, ast.List):
        elements = [extract_lambda_body(el) for el in body_node.elts]
        return f"[{', '.join(elements)}]"
    elif isinstance(body_node, ast.Dict):
        keys = [extract_lambda_body(k) for k in body_node.keys]
        values = [extract_lambda_body(v) for v in body_node.values]
        pairs = [f"{k}: {v}" for k, v in zip(keys, values)]
        return f"{{{', '.join(pairs)}}}"
    elif isinstance(body_node, ast.Subscript):
        value = extract_lambda_body(body_node.value)
        if hasattr(ast, 'Index') and isinstance(body_node.slice, ast.Index):
            slice_val = extract_lambda_body(body_node.slice.value)
        else:
            slice_val = extract_lambda_body(body_node.slice)
        return f"{value}[{slice_val}]"
    elif isinstance(body_node, ast.ListComp):
        return "<list_comprehension>"
    elif isinstance(body_node, ast.DictComp):
        return "<dict_comprehension>"
    elif isinstance(body_node, ast.JoinedStr):
        parts = []
        for value in body_node.values:
            if isinstance(value, ast.Constant):
                parts.append(str(value.value))
            elif isinstance(value, ast.Str):
                parts.append(value.s)
            else:
                parts.append(f"{{{extract_lambda_body(value)}}}")
        return f"f\"{''.join(parts)}\""
    elif isinstance(body_node, ast.FormattedValue):
        return f"{{{extract_lambda_body(body_node.value)}}}"
    else:
        return f"<complex_expression:{type(body_node).__name__}>"