"""Extract AUTOSAR-style API symbols from specification PDFs."""

from __future__ import annotations

import argparse
import re
from pathlib import Path

from pypdf import PdfReader


def parseArgs() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("pdf", type=Path)
    parser.add_argument("prefix")
    return parser.parse_args()


def main() -> None:
    args = parseArgs()
    text = "\n".join(page.extract_text() or "" for page in PdfReader(args.pdf).pages)
    pattern = rf"\b{re.escape(args.prefix)}_[A-Za-z][A-Za-z0-9_]*\b"
    print("\n".join(sorted(set(re.findall(pattern, text)))))


if __name__ == "__main__":
    main()
