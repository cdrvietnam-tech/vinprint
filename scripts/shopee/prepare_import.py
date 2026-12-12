"""Prepare an offline review inventory. Does not publish or call Shopee."""
import csv
import json
import sys
from pathlib import Path

SHOP = "234032873"


def prepare(snapshot):
    products = {}
    errors = {}
    duplicates = 0
    for record in snapshot["products"]:
        item = record["listing"]
        if str(item.get("shop_id")) != SHOP or not str(item.get("item_id", "")).isdigit():
            raise ValueError("Unexpected shop or item ID")
        key = str(item["item_id"])
        detail = record.get("detail") or {}
        valid = not detail.get("error") and str(detail.get("item_id")) == key and str(detail.get("shop_id")) == SHOP
        if detail.get("error"):
            code = detail.get("error_code", "UNKNOWN")
            errors[code] = errors.get(code, 0) + 1
        if key in products:
            duplicates += 1
            if valid and detail.get("image_url"):
                products[key]["image_url"] = detail["image_url"]
            continue
        products[key] = {
            "item_id": key, "shop_id": SHOP,
            "name": item["name"],
            "source_url": f"https://shopee.vn/product/{SHOP}/{key}",
            "source_price_min_vnd": item.get("price_min"),
            "source_price_max_vnd": item.get("price_max"),
            "image_url": detail.get("image_url", "") if valid else "",
            "description": "", "variants": None, "stock": None,
            "publication_status": "draft_requires_seller_export",
        }
    rows = list(products.values())
    report = {
        "input_rows": len(snapshot["products"]), "unique_products": len(rows),
        "duplicate_rows": duplicates,
        "products_with_image_url": sum(bool(x["image_url"]) for x in rows),
        "detail_errors": errors, "complete": False,
        "missing": ["seller catalog reconciliation", "full descriptions", "gallery images", "variant IDs and names", "per-variant prices", "SKU", "stock"],
        "source": snapshot["source"], "retrievedAt": snapshot["retrievedAt"],
        "note": "Third-party affiliate snapshot is not the full authoritative catalog. Prices and sales estimates must not be imported as confirmed website prices or customer reviews.",
    }
    return rows, report


def csv_safe(value):
    text = "" if value is None else str(value)
    return "'" + text if text.lstrip().startswith(("=", "+", "-", "@")) else text


if __name__ == "__main__":
    source, target = map(Path, sys.argv[1:3])
    snapshot = json.loads(source.read_text(encoding="utf-8"))
    rows, report = prepare(snapshot)
    target.mkdir(parents=True, exist_ok=True)
    (target / "inventory.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    (target / "completeness.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    with (target / "inventory.csv").open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows({key: csv_safe(value) for key, value in row.items()} for row in rows)
    print(json.dumps(report, ensure_ascii=True))
