#!/usr/bin/env python3
"""Validate portable manifests against the bundled, unmodified official schemas."""
import json
from pathlib import Path
import sys

try:
    from jsonschema import Draft202012Validator
except ImportError:
    raise SystemExit("Optional schema check requires Python's jsonschema package. The Node package validator has no dependencies.")

root = Path(__file__).resolve().parent.parent
failed = False
for name in ("plugin", "mcp"):
    schema = json.loads((root / "scripts" / "schemas" / f"{name}.schema.json").read_text())
    document = json.loads((root / f"{name}.json").read_text())
    Draft202012Validator.check_schema(schema)
    errors = sorted(Draft202012Validator(schema).iter_errors(document), key=lambda error: str(error.path))
    if errors:
        failed = True
        for error in errors:
            path = ".".join(map(str, error.path)) or "<root>"
            print(f"{name}.json:{path}: {error.message}", file=sys.stderr)
    else:
        print(f"{name}.json validates against official Agent Plugins 1.0.0 schema")
sys.exit(1 if failed else 0)
