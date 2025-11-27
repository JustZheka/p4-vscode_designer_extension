import ast

def handle_import(analyzer, node: ast.Import):
    for alias in node.names:
        if alias.name == 'tkinter':
            analyzer.imports['tkinter'] = alias.asname or 'tkinter'

def handle_import_from(analyzer, node: ast.ImportFrom):
    if node.module == 'tkinter':
        for alias in node.names:
            analyzer.imports[alias.name] = alias.asname or alias.name
    elif node.module == 'tkinter.ttk':
        for alias in node.names:
            analyzer.imports[alias.name] = alias.asname or alias.name