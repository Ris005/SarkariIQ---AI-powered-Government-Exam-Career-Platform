from django.test import TestCase
from django.urls import reverse


class AccountApiTests(TestCase):
    def test_registration_login_me_and_logout(self):
        register = self.client.post(
            "/api/auth/register/",
            {"username": "testuser", "email": "test@example.com", "password": "StrongPass#2026"},
            content_type="application/json",
        )
        self.assertEqual(register.status_code, 201)
        self.assertTrue(self.client.session.get("_auth_user_id"))

        me = self.client.get("/api/auth/me/")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["username"], "testuser")

        logout = self.client.post("/api/auth/logout/", {}, content_type="application/json")
        self.assertEqual(logout.status_code, 200)
        self.assertFalse(self.client.session.get("_auth_user_id"))

        login = self.client.post(
            "/api/auth/login/",
            {"identifier": "test@example.com", "password": "StrongPass#2026"},
            content_type="application/json",
        )
        self.assertEqual(login.status_code, 200)
