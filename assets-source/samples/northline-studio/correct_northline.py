#!/usr/bin/env python3
"""Rebuild the published Northline Studio A101 sheets from the preserved September 2026 originals.

The first generator is not in this repository. The originals stay in original/ because the
recorded app sessions and northline-studio-reviewed.pdf used them. This script edits only the
drawing operators listed below, so the scale, grid, rooms and dimensions stay exact.
Usage: correct_northline.py OUTPUT_DIR   (needs pypdf; output is deterministic)
"""
from pathlib import Path
import sys

from pypdf import PdfReader, PdfWriter
from pypdf.generic import StreamObject

BLACK = ".086275 .086275 .086275 RG"
GREY = ".854902 .854902 .854902 RG"
CORNERS = ["96 216", "960 216", "960 720", "96 720"]


def wall(width: str, color: str, start: str, end: str) -> str:
    return f"{width} w\n{color}\nn {start} m {end} l S\n"


OUTER_OLD = "".join(
    wall("9", BLACK, start, end) + wall("6", GREY, start, end)
    for start, end in zip(CORNERS, CORNERS[1:] + CORNERS[:1])
)
# One closed, mitred outline, black then grey: faces meet at each corner and its points stay on the grid
OUTLINE = f"n {CORNERS[0]} m " + "".join(f"{point} l " for point in CORNERS[1:]) + "h S\n"
OUTER_NEW = f"9 w\n{BLACK}\n{OUTLINE}6 w\n{GREY}\n{OUTLINE}"
COMMON = [
    (OUTER_OLD, OUTER_NEW, 1),
    # Turn both reception chairs so their backs are away from the round table
    ("0 1 -1 0 245.4 ", "0 -1 1 0 245.4 ", 2),
    # Stop the rule short of the north arrow
    ("n 1030 210 m 1255 210 l S", "n 1030 210 m 1195 210 l S", 1),
]
REVISION_B = [
    ("(Meeting room enlarged)", "(Meeting room +2'-0\", 8 seats.)", 1),
    ("(by 2'-0\".)", "(Focus room -2'-0\".)", 1),
]


def correct(source: Path, output: Path, edits) -> None:
    writer = PdfWriter(clone_from=PdfReader(source))
    page = writer.pages[0]
    data = page.get_contents().get_data().decode("latin-1")
    for old, new, count in edits:
        if data.count(old) != count:
            raise SystemExit(f"{source.name}: expected {count} of {old!r}, found {data.count(old)}")
        data = data.replace(old, new)
    stream = StreamObject()
    stream.set_data(data.encode("latin-1"))
    writer._replace_object(page.raw_get("/Contents"), stream.flate_encode())
    writer.write(output)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    here, target = Path(__file__).resolve().parent / "original", Path(sys.argv[1])
    target.mkdir(parents=True, exist_ok=True)
    for revision, edits in (("a", COMMON), ("b", COMMON + REVISION_B)):
        name = f"northline-studio-rev-{revision}.pdf"
        correct(here / name, target / name, edits)
