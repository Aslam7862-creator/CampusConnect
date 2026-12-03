import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from supabase_auth.errors import AuthApiError

os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
os.environ.setdefault("SUPABASE_PUBLISHABLE_KEY", "publishable-test-key")

from backend.app.main import app


class AuthenticationTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_user_id_header_does_not_authenticate(self):
        response = self.client.get(
            "/api/me/registrations",
            headers={"X-User-ID": "22222222-2222-2222-2222-222222222222"},
        )

        self.assertEqual(response.status_code, 401)

    def test_invalid_bearer_token_is_rejected(self):
        with patch(
            "backend.app.auth.supabase.auth.get_user",
            side_effect=AuthApiError("Invalid token", 401, None),
        ):
            response = self.client.get(
                "/api/me/registrations",
                headers={"Authorization": "Bearer invalid-token"},
            )

        self.assertEqual(response.status_code, 401)


if __name__ == "__main__":
    unittest.main()
