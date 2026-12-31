#!/usr/bin/env python3
"""
Convert the restaurant's POS Excel export into data/menu/import_items_template.csv.

Usage:
  python3 scripts/convert-menu-xlsx-to-pos-csv.py path/to/menu.xlsx
  python3 scripts/convert-menu-xlsx-to-pos-csv.py path/to/menu.xlsx -o data/menu/import_items_template.csv
"""

from __future__ import annotations

import argparse
import csv
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

POS_CSV_HEADER = [
    "Name",
    "Online_Name",
    "Description",
    "Short_Code",
    "Sap_Code",
    "HSN_Code",
    "Parent_Category",
    "Category",
    "Category_online_display",
    "Price",
    "Attributes",
    "Goods_Services",
    "Rank",
    "Packing_Charges",
    "Allow_Decimal_Qty",
    "Addon_Group_Name",
    "Addon_Group_Selection",
    "Addon_Group_Min",
    "Addon_Group_Max",
    "Variation_group_name",
    "Variation",
    "Variation_Price",
    "Variation_Sap_Code",
    "Variation_Packing_Charges",
]

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def col_idx(ref: str) -> int:
    m = re.match(r"([A-Z]+)", ref)
    if not m:
        return 0
    col = 0
    for ch in m.group(1):
        col = col * 26 + (ord(ch) - 64)
    return col - 1


def read_xlsx_rows(path: Path) -> list[list[str]]:
    with zipfile.ZipFile(path) as z:
        ss = ET.fromstring(z.read("xl/sharedStrings.xml"))
        strings: list[str] = []
        for si in ss.findall("m:si", NS):
            text = "".join(
                t.text or ""
                for t in si.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t")
            )
            strings.append(text)
        sh = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
        table: list[list[str]] = []
        for row in sh.findall(".//m:sheetData/m:row", NS):
            cells: dict[int, str] = {}
            width = 0
            for c in row.findall("m:c", NS):
                ci = col_idx(c.get("r", "A1"))
                v = c.find("m:v", NS)
                if v is None:
                    val = ""
                elif c.get("t") == "s":
                    val = strings[int(v.text)]
                else:
                    val = v.text or ""
                cells[ci] = val.strip()
                width = max(width, ci + 1)
            table.append([cells.get(i, "") for i in range(width)])
    return table


def normalize_dietary(raw: str) -> str:
    v = raw.strip().lower()
    if v == "veg":
        return "veg"
    if v == "egg":
        return "Egg"
    if v in ("non-veg", "non veg", "nonveg"):
        return "non veg"
    return "non veg"


def excel_to_pos_rows(table: list[list[str]]) -> list[dict[str, str]]:
    if not table:
        raise ValueError("Workbook is empty")
    header = table[0]
    idx = {name: header.index(name) for name in header}

    required = [
        "Category",
        "Item Name",
        "Online Display Name",
        "Price",
        "Description",
        "Dietary",
    ]
    for name in required:
        if name not in idx:
            raise ValueError(f"Excel sheet missing column: {name}")

    rows: list[dict[str, str]] = []
    for line in table[1:]:
        def cell(name: str) -> str:
            i = idx[name]
            return line[i].strip() if i < len(line) else ""

        category = cell("Category")
        name = cell("Item Name")
        online = cell("Online Display Name") or name
        if not category or not online:
            continue
        price = cell("Price")
        rank = cell("Rank") if "Rank" in idx else ""
        short = cell("Short Code") if "Short Code" in idx else ""
        sap = cell("Sap Code") if "Sap Code" in idx else ""
        hsn = cell("HSN Code") if "HSN Code" in idx else ""
        packing = cell("Packing Charges") if "Packing Charges" in idx else ""
        decimal_qty = cell("Allow Decimal Qty") if "Allow Decimal Qty" in idx else ""
        goods = cell("Goods/Services") if "Goods/Services" in idx else "Services"

        rows.append(
            {
                "Name": name,
                "Online_Name": online,
                "Description": cell("Description"),
                "Short_Code": short,
                "Sap_Code": sap,
                "HSN_Code": hsn,
                "Parent_Category": "",
                "Category": category,
                "Category_online_display": category,
                "Price": price,
                "Attributes": normalize_dietary(cell("Dietary")),
                "Goods_Services": goods,
                "Rank": rank,
                "Packing_Charges": packing,
                "Allow_Decimal_Qty": decimal_qty,
                "Addon_Group_Name": "",
                "Addon_Group_Selection": "",
                "Addon_Group_Min": "",
                "Addon_Group_Max": "",
                "Variation_group_name": "",
                "Variation": "",
                "Variation_Price": "",
                "Variation_Sap_Code": "",
                "Variation_Packing_Charges": "",
            }
        )
    return rows


def main() -> int:
    parser = argparse.ArgumentParser(description="Convert menu Excel export to POS CSV.")
    parser.add_argument("xlsx", type=Path, help="Path to .xlsx export")
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=Path("data/menu/import_items_template.csv"),
        help="Output CSV path (default: data/menu/import_items_template.csv)",
    )
    args = parser.parse_args()

    if not args.xlsx.is_file():
        print(f"File not found: {args.xlsx}", file=sys.stderr)
        return 1

    table = read_xlsx_rows(args.xlsx)
    pos_rows = excel_to_pos_rows(table)
    args.output.parent.mkdir(parents=True, exist_ok=True)

    with args.output.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=POS_CSV_HEADER, lineterminator="\n")
        writer.writeheader()
        writer.writerows(pos_rows)

    print(f"Wrote {len(pos_rows)} items to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())