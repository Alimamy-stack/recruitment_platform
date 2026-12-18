from datetime import date, timedelta
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework.test import APIClient

from applications.models import Job, JobSeekerApplication
from profiles.models import JobSeekerProfile, RecruiterProfile


class OwnCvTests(TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        override = override_settings(MEDIA_ROOT=directory.name)
        override.enable()
        self.addCleanup(override.disable)
        users = get_user_model().objects
        self.owner = users.create_user(email="owner@example.test", role="job_seeker", password="synthetic")
        self.other = users.create_user(email="other@example.test", role="job_seeker", password="synthetic")
        self.recruiter = users.create_user(email="recruiter@example.test", role="recruiter", password="synthetic")
        self.profile = JobSeekerProfile.objects.create(user=self.owner)
        self.employer = RecruiterProfile.objects.create(user=self.recruiter)
        self.client = APIClient()
        self.url = reverse("cv-coach-own-resume")

    def attach(self, title, filename, data):
        job = Job.objects.create(
            title=title, recruiter=self.employer, description="Synthetic",
            requirements="Synthetic", location="Test", deadline=date.today() + timedelta(days=7),
        )
        app = JobSeekerApplication(applicant=self.profile, job=job)
        app.resume.save(filename, ContentFile(data), save=False)
        app.save()
        return app

    def test_owner_gets_latest_file_without_caching(self):
        self.attach("Old", "old.pdf", b"%PDF-old")
        self.attach("Latest", "latest.pdf", b"%PDF-new")
        self.client.force_authenticate(self.owner)
        response = self.client.get(self.url)
        try:
            self.assertEqual(response.status_code, 200)
            self.assertEqual(b"".join(response.streaming_content), b"%PDF-new")
            self.assertIn("no-store", response["Cache-Control"])
            self.assertIn("private", response["Cache-Control"])
            self.assertEqual(response["X-Content-Type-Options"], "nosniff")
            self.assertNotIn("latest", response["Content-Disposition"])
        finally:
            response.close()

    def test_other_account_cannot_fetch_owner_file_even_with_id(self):
        app = self.attach("Latest", "latest.pdf", b"%PDF-owner")
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(self.url, {"application_id": app.pk}).status_code, 404)

    def test_recruiter_and_anonymous_are_denied(self):
        self.attach("Latest", "latest.pdf", b"%PDF-owner")
        self.assertIn(self.client.get(self.url).status_code, (401, 403))
        self.client.force_authenticate(self.recruiter)
        self.assertEqual(self.client.get(self.url).status_code, 403)

    def test_unsupported_file_type_is_not_served(self):
        self.attach("Bad file", "unsafe.html", b"<html>not a CV</html>")
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.client.get(self.url).status_code, 404)
