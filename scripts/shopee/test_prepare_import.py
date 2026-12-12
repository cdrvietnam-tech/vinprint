import unittest
from prepare_import import prepare, csv_safe


class ImportTests(unittest.TestCase):
    def snapshot(self, records):
        return {"products": records, "source": "test", "retrievedAt": "2026-12-12"}

    def item(self, detail=None):
        return {"listing": {"item_id": "123", "shop_id": "234032873", "name": "Tem"}, "detail": detail}

    def test_error_objects_are_not_successful_details(self):
        rows, report = prepare(self.snapshot([self.item({"error": "Limited", "error_code": "RATE_LIMITED"})]))
        self.assertEqual(report["products_with_image_url"], 0)
        self.assertFalse(report["complete"])
        self.assertIsNone(rows[0]["stock"])

    def test_dedup_and_keep_valid_image(self):
        rows, report = prepare(self.snapshot([self.item(), self.item({"item_id": "123", "shop_id": "234032873", "image_url": "https://cf.shopee.vn/file/test"})]))
        self.assertEqual(len(rows), 1)
        self.assertEqual(report["duplicate_rows"], 1)
        self.assertEqual(report["products_with_image_url"], 1)

    def test_wrong_shop_rejected(self):
        item = self.item()
        item["listing"]["shop_id"] = "1"
        with self.assertRaises(ValueError):
            prepare(self.snapshot([item]))

    def test_spreadsheet_formula_escaped(self):
        self.assertEqual(csv_safe(" =1+1"), "' =1+1")


if __name__ == "__main__":
    unittest.main()
