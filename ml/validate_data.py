"""Checks the generated career table and model file without any third-party packages.

    python ml/validate_data.py

Run it after `npm run ml:data` or `npm run ml:train`. Exits 1 and lists every problem it finds, so a bad rebuild is
caught before it reaches the app. It mirrors src/ml/data.test.ts so the data can be checked without Node.
"""

import json
import math
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
FEATURES = 21
FIELDS = ["tech", "eng", "sci", "health", "biz", "creative", "edu", "law", "trades", "agri"]
CODE = re.compile(r"^\d{2}-\d{4}\.\d{2}$")


def check_careers(data):
    problems = []
    careers = data.get("careers") if isinstance(data, dict) else None
    if not isinstance(careers, list) or len(careers) < 500:
        return ["careers.json: expected a list of at least 500 careers"]
    seen = set()
    for c in careers:
        code = c.get("c", "?")
        if not CODE.match(str(code)):
            problems.append(f"{code}: bad O*NET code")
        if code in seen:
            problems.append(f"{code}: duplicate code")
        seen.add(code)
        if not str(c.get("t", "")).strip():
            problems.append(f"{code}: empty title")
        if len(str(c.get("d", "")).strip()) < 10:
            problems.append(f"{code}: missing description")
        if c.get("f") not in FIELDS:
            problems.append(f"{code}: unknown field {c.get('f')!r}")
        if c.get("z") not in (3, 4, 5):
            problems.append(f"{code}: bad job zone {c.get('z')!r}")
        v = c.get("v")
        if not isinstance(v, list) or len(v) != FEATURES or not all(isinstance(x, (int, float)) and math.isfinite(x) for x in v):
            problems.append(f"{code}: profile must be {FEATURES} finite numbers")
    for field in FIELDS:
        if not any(c.get("f") == field for c in careers):
            problems.append(f"no careers in field {field}")
    return problems


def check_model(model):
    problems = []
    if not isinstance(model, dict):
        return ["careerModel.json: not an object"]
    if model.get("classes") != FIELDS:
        problems.append("model classes do not match the app's field order")
    if len(model.get("features", [])) != FEATURES:
        problems.append(f"model must use {FEATURES} features")
    layers = model.get("layers")
    if not layers:
        problems.append("model has no layers")
    elif len(layers[-1].get("bias", [])) != len(FIELDS):
        problems.append("last layer must have one output per field")
    return problems


def main():
    problems = []
    problems += check_careers(json.loads((ROOT / "src/ml/careers.json").read_text(encoding="utf-8")))
    problems += check_model(json.loads((ROOT / "src/ml/careerModel.json").read_text(encoding="utf-8")))
    if problems:
        print("\n".join(problems[:50]))
        print(f"{len(problems)} problem(s)")
        return 1
    print("career table and model look consistent")
    return 0


if __name__ == "__main__":
    sys.exit(main())
