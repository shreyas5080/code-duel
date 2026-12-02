import unittest
from uuid import uuid4

from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from backend.database.models import Base, Profile
from backend.database.url import normalize_database_url


class ProfileModelTests(unittest.TestCase):
    def setUp(self) -> None:
        self.engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(self.engine)
        self.session = Session(self.engine)

    def tearDown(self) -> None:
        self.session.close()
        self.engine.dispose()

    def test_profile_defaults_and_auth_identity(self) -> None:
        auth_user_id = uuid4()
        profile = Profile(auth_user_id=auth_user_id, username="coder")
        self.session.add(profile)
        self.session.commit()

        stored_profile = self.session.get(Profile, profile.id)
        self.assertIsNotNone(stored_profile)
        self.assertEqual(stored_profile.auth_user_id, auth_user_id)
        self.assertEqual(stored_profile.elo, 800)
        self.assertEqual(stored_profile.rank_title, "Class C")
        self.assertEqual(stored_profile.streak_days, 0)
        self.assertEqual(stored_profile.achievements, [])
        self.assertIsNotNone(stored_profile.created_at)

        stored_profile.achievements.append("Perfect Programmer")
        self.session.commit()
        self.session.expire(stored_profile, ["achievements"])
        self.assertEqual(stored_profile.achievements, ["Perfect Programmer"])

    def test_auth_user_id_must_be_unique(self) -> None:
        auth_user_id = uuid4()
        self.session.add(Profile(auth_user_id=auth_user_id, username="first"))
        self.session.commit()

        self.session.add(Profile(auth_user_id=auth_user_id, username="second"))
        with self.assertRaises(IntegrityError):
            self.session.commit()


class DatabaseUrlTests(unittest.TestCase):
    def test_postgres_urls_use_installed_psycopg2_driver(self) -> None:
        for driver in ("postgres", "postgresql"):
            with self.subTest(driver=driver):
                url = normalize_database_url(f"{driver}://user:password@localhost/code_duel")
                self.assertEqual(url.drivername, "postgresql+psycopg2")
                self.assertEqual(make_url(url.render_as_string()).database, "code_duel")

    def test_non_postgres_urls_keep_their_driver(self) -> None:
        url = normalize_database_url("sqlite:///code_duel.db")
        self.assertEqual(url.drivername, "sqlite")
