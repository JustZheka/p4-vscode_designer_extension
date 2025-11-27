import ast

from .extractors import extract_call_parameters

def update_widget_placement(analyzer, target_var: str, call_node: ast.Call, method: str):
    widget = None
    for w in analyzer.widgets:
        if w['variable_name'] == target_var:
            widget = w
            break

    if not widget:
        return

    placement_params = extract_call_parameters(analyzer, call_node)

    if method == 'place':
        widget['placement'] = {
            'method': 'place',
            'x': placement_params.get('x', 0),
            'y': placement_params.get('y', 0),
            'width': placement_params.get('width'),
            'height': placement_params.get('height'),
            'relx': placement_params.get('relx'),
            'rely': placement_params.get('rely'),
            'relwidth': placement_params.get('relwidth'),
            'relheight': placement_params.get('relheight'),
        }
    elif method == 'grid':
        widget['placement'] = {
            'method': 'grid',
            'row': placement_params.get('row', 0),
            'column': placement_params.get('column', 0),
            'rowspan': placement_params.get('rowspan', 1),
            'columnspan': placement_params.get('columnspan', 1),
            'padx': placement_params.get('padx', 0),
            'pady': placement_params.get('pady', 0),
            'sticky': placement_params.get('sticky', ''),
        }