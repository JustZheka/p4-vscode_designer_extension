#!/usr/bin/env python3
 

import sys
import json

try:
    from tk_ast.parser import parse_tkinter_code, parse_file
except Exception as e:
    raise RuntimeError(
        f"Failed to import tk_ast package: {e}. Ensure 'tk_ast' exists next to this script."
    )


if __name__ == '__main__':
    if len(sys.argv) > 1:
        print(parse_file(sys.argv[1]))
    else:
        code = sys.stdin.read()
        result = parse_tkinter_code(code)
        print(json.dumps(result, indent=2, ensure_ascii=False))