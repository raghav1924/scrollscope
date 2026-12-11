import unittest
from backend.main import BUILTIN_TIMELINES, health


class TestScrollScopeBackend(unittest.TestCase):
    def test_health(self):
        res = health()
        self.assertEqual(res["status"], "ok")
        self.assertEqual(res["service"], "scrollscope-api")

    def test_builtin_timelines(self):
        self.assertGreaterEqual(len(BUILTIN_TIMELINES), 4)


if __name__ == "__main__":
    unittest.main()
