"""Validate the shared presentation JSON contract and its fixtures."""

from __future__ import annotations

import json
from pathlib import Path

from jsonschema import Draft202012Validator


ROOT = Path(__file__).resolve().parents[1]
SCHEMA_PATH = ROOT / "schemas" / "presentation-pipeline.schema.json"
FIXTURE_DIR = ROOT / "schemas" / "fixtures"


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> None:
    schema = load(SCHEMA_PATH)
    Draft202012Validator.check_schema(schema)
    validator = Draft202012Validator(schema)

    valid = load(FIXTURE_DIR / "reviewed-deck.valid.json")
    validator.validate(valid)

    invalid = load(FIXTURE_DIR / "reviewed-deck.invalid.json")
    errors = list(validator.iter_errors(invalid))
    if not errors:
        raise AssertionError("invalid fixture unexpectedly passed")

    print(f"contract valid · invalid fixture rejected with {len(errors)} error(s)")


if __name__ == "__main__":
    main()
