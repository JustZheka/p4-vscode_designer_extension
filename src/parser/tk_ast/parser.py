import ast
import json
from typing import Dict, Any, List

from tk_ast.analyzer import TkinterAnalyzer
from tk_ast.grid_layout import GridLayoutAnalyzer


def parse_tkinter_code(code: str) -> Dict[str, Any]:
    try:
        tree = ast.parse(code)
        analyzer = TkinterAnalyzer()
        analyzer.visit(tree)
        grid_analyzer = GridLayoutAnalyzer()
        widgets = grid_analyzer.analyze_grid_layout(analyzer.widgets)
        result: Dict[str, Any] = {
            'window': analyzer.window_config,
            'widgets': widgets,
            'command_callbacks': analyzer.command_callbacks,
            'bind_events': analyzer.bind_events,
            'success': True
        }

        return result

    except SyntaxError as e:
        return {
            'error': f'Syntax error: {e}',
            'success': False
        }
    except Exception as e:
        return {
            'error': f'Parsing error: {e}',
            'success': False
        }


def parse_file(filename: str) -> str:
    try:
        with open(filename, 'r', encoding='utf-8') as f:
            code = f.read()
        result = parse_tkinter_code(code)
        return json.dumps(result, indent=2, ensure_ascii=False)

    except FileNotFoundError:
        return json.dumps({
            'error': f'File not found: {filename}',
            'success': False
        }, ensure_ascii=False)
    except Exception as e:
        return json.dumps({
            'error': f'File reading error: {e}',
            'success': False
        }, ensure_ascii=False)
