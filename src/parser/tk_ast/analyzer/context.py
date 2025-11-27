import ast

def enter_class(analyzer, node: ast.ClassDef):
    analyzer.current_class = node.name

def exit_class(analyzer, prev):
    analyzer.current_class = prev

def enter_function(analyzer, node: ast.FunctionDef):
    analyzer.current_method = node.name

def exit_function(analyzer, prev):
    analyzer.current_method = prev