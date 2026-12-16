import copy
import json
from pathlib import Path
import unittest

import validate_data as v

ROOT = Path(__file__).resolve().parent.parent
CAREERS = json.loads((ROOT / "src/ml/careers.json").read_text(encoding="utf-8"))
MODEL = json.loads((ROOT / "src/ml/careerModel.json").read_text(encoding="utf-8"))


class ValidateDataTests(unittest.TestCase):
    def test_the_shipped_data_is_valid(self):
        self.assertEqual(v.check_careers(CAREERS), [])
        self.assertEqual(v.check_model(MODEL), [])

    def test_a_bad_code_duplicate_and_short_profile_are_reported(self):
        bad = copy.deepcopy(CAREERS)
        bad["careers"][0]["c"] = "nope"
        bad["careers"][1]["c"] = bad["careers"][2]["c"]
        bad["careers"][3]["v"] = bad["careers"][3]["v"][:5]
        text = "\n".join(v.check_careers(bad))
        self.assertIn("bad O*NET code", text)
        self.assertIn("duplicate code", text)
        self.assertIn("profile must be 21 finite numbers", text)

    def test_a_field_with_no_careers_is_reported(self):
        bad = copy.deepcopy(CAREERS)
        bad["careers"] = [c for c in bad["careers"] if c["f"] != "agri"]
        self.assertIn("no careers in field agri", v.check_careers(bad))

    def test_too_few_careers(self):
        self.assertEqual(len(v.check_careers({"careers": []})), 1)

    def test_a_model_with_the_wrong_classes_is_reported(self):
        bad = copy.deepcopy(MODEL)
        bad["classes"] = list(reversed(bad["classes"]))
        self.assertTrue(v.check_model(bad))


if __name__ == "__main__":
    unittest.main()
