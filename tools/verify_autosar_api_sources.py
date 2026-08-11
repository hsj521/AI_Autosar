"""Verify fixed standard API symbols against local AUTOSAR specification PDFs."""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

from pypdf import PdfReader

from knowledge_graph_model import MODULES, STD


def parseArgs() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("spec_dir", type=Path, help="Directory containing AUTOSAR R22-11 PDFs")
    return parser.parse_args()


def pdfName(url: str) -> str | None:
    name = Path(urlparse(url).path).name
    return name if name.lower().endswith(".pdf") else None


def extractText(path: Path, cache: dict[Path, str]) -> str:
    if path not in cache:
        cache[path] = "\n".join(page.extract_text() or "" for page in PdfReader(path).pages)
    return cache[path]


def main() -> int:
    args = parseArgs()
    cache: dict[Path, str] = {}
    missingFiles: set[Path] = set()
    missingSymbols: list[str] = []
    checked = 0

    for module in MODULES:
        sourcePaths = []
        for source in module["sources"]:
            name = pdfName(source)
            if name is None:
                continue
            path = args.spec_dir / name
            if path.exists():
                sourcePaths.append(path)
            else:
                missingFiles.add(path)
        for entry in module["apis"]:
            if entry["classification"] != STD:
                continue
            symbol = entry["symbol"]
            if "<" in symbol or ">" in symbol:
                missingSymbols.append(
                    f"{module['id']}: fixed API classification contains placeholder: {symbol}"
                )
                continue
            checked += 1
            if not sourcePaths:
                missingSymbols.append(f"{module['id']}: no local PDF source for {symbol}")
                continue
            pattern = re.compile(rf"(?<![A-Za-z0-9_]){re.escape(symbol)}(?![A-Za-z0-9_])")
            if not pattern.search(extractText(sourcePaths[0], cache)):
                missingSymbols.append(f"{module['id']}: {symbol}")

    if missingFiles:
        print(f"WARNING: {len(missingFiles)} referenced PDF(s) not present")
        for path in sorted(missingFiles):
            print(f"- {path.name}")
    if missingSymbols:
        print(f"FAILED: {len(missingSymbols)} standard API source check(s)")
        for item in missingSymbols:
            print(f"- {item}")
        return 1
    print("PASS: fixed AUTOSAR API symbols found in local R22-11 specifications")
    print(f"- symbols checked: {checked}")
    print(f"- PDFs parsed: {len(cache)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
