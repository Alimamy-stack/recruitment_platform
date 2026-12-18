"""Browser regression using only synthetic files and stubbed recruitment API."""
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from zipfile import ZipFile
import os

from playwright.sync_api import expect, sync_playwright
from reportlab.pdfgen import canvas

APP = Path(__file__).resolve().parents[3]
TEMPLATE_HASH = "445965e000daad4fc31a659f4f28db2ba263ee4d518362399d77080675b08093"

class Static(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

    def do_GET(self):
        if "." not in urlsplit(self.path).path.rsplit("/", 1)[-1]:
            self.path = "/index.html"
        return super().do_GET()


def pdf(text):
    b = BytesIO()
    drawing = canvas.Canvas(b)
    if text:
        drawing.drawString(50, 700, text)
    drawing.showPage()
    drawing.save()
    return b.getvalue()


def docx(text):
    b = BytesIO()
    with ZipFile(b, "w") as archive:
        archive.writestr("word/document.xml",
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            f'<w:body><w:p><w:r><w:t>{text}</w:t></w:r></w:p></w:body></w:document>')
    return b.getvalue()


server = ThreadingHTTPServer(("127.0.0.1", 0), lambda *a: Static(*a, directory=str(APP / "dist")))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
resume_path = "/access/cv-coach/resume/"
fixture = "Built a React dashboard. Wrote unit tests. Interested in Git."
cases = [
    (320, "application/pdf", pdf(fixture), None),
    (390, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", docx(fixture), None),
    (430, "application/pdf", pdf(""), "couldn’t find enough readable text"),
    (1280, None, None, "No compatible saved CV found"),
    (375, "application/pdf", pdf("Documented hydraulic pump maintenance."), None),
]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),
                                args=["--no-sandbox", "--disable-dev-shm-usage"])
    for width, content_type, body, error in cases:
        requests = []
        unexpected = []
        context = browser.new_context(viewport={"width": width, "height": 844},
                                      is_mobile=width < 500, has_touch=width < 500)
        context.add_init_script("""(() => {
          localStorage.setItem("accessToken","fixture."+btoa(JSON.stringify({user_id:7, exp:4102444800}))+".fixture");
          localStorage.setItem("user",JSON.stringify({role:"job_seeker",email:"sample@example.test"}));
        })()""")

        def route_api(route):
            path = urlsplit(route.request.url).path
            if path == resume_path:
                assert route.request.method == "GET"
                assert route.request.headers.get("authorization", "").startswith("Bearer fixture.")
                requests.append(path)
                if body is None:
                    return route.fulfill(status=404, json={"detail": "Not found"})
                return route.fulfill(content_type=content_type, body=body)
            if path in ("/access/applications/", "/profile/job/seeker/", "/access/jobs/"):
                return route.fulfill(json={"results": []})
            if route.request.url.startswith(base+"/"):
                return route.continue_()
            # Legacy site typography requests are unrelated to CV content.
            if path not in ("/ajax/libs/font-awesome/6.7.2/css/all.min.css", "/css2"):
                unexpected.append(path)
            return route.abort()

        context.route("**/*", route_api)
        page = context.new_page()
        page.goto(base + "/dashboard")
        expect(page.get_by_role("heading", name="CV Coach")).to_be_visible()
        if width < 500:
            bell = page.get_by_role("button", name="Notifications")
            if bell.count():
                bell.click()
                page.keyboard.press("Escape")
        assert page.evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth")
        action = page.get_by_role("button", name="Compare my CV")
        expect(action).to_be_disabled()
        assert requests == []
        search = page.get_by_label("Search for a role or track")
        search.fill("airline pilot")
        expect(page.get_by_text("No supported track matches this search.")).to_be_visible()
        expect(action).to_be_disabled()
        assert requests == []
        if width == 375:
            search.fill("marine service technician")
            expect(action).to_be_disabled()
            page.get_by_label("Requirements for this role").fill("Hydraulic pump maintenance\nValve inspections")
            expect(action).to_be_enabled()
            assert requests == []
            action.click()
            expect(page.get_by_role("heading", name="Possible evidence in your CV")).to_be_visible(timeout=14000)
            expect(page.get_by_text("Hydraulic pump maintenance", exact=True)).to_be_visible()
            expect(page.get_by_text("Valve inspections", exact=True)).to_be_visible()
        else:
            page.get_by_role("button", name="Show all tracks").click()
            expect(page.get_by_label("Target track").get_by_role("option", name="Business Administration & Operations")).to_have_count(1)
            assert page.locator('select optgroup[label="ThinkGreen role profiles"] option').count() == 11
            search.fill("Business Administration and Operations")
            expect(page.get_by_label("Target track").get_by_role("option", name="Business Administration & Operations")).to_have_count(1)
            search.fill("data science")
            expect(page.get_by_label("Target track").get_by_role("option", name="Data Scientist")).to_have_count(1)
            search.fill("project management")
            expect(page.get_by_label("Target track").get_by_role("option", name="Project Management")).to_have_count(1)
            page.get_by_role("button", name="Compare with a job description").click()
            expect(page.get_by_label("Requirements for this role")).to_be_visible()
            expect(action).to_be_disabled()
            page.get_by_role("button", name="Use a listed track instead").click()
            search.fill("software development")
            page.get_by_label("Target track").select_option("software")
            assert requests == []
            action.click()
            if error:
                expect(page.get_by_role("status").get_by_text(error, exact=False)).to_be_visible(timeout=14000)
            else:
                expect(page.get_by_role("heading", name="One practical next step")).to_be_visible(timeout=14000)
                expect(page.get_by_text("Testing and debugging", exact=True)).to_be_visible()
                expect(page.get_by_text("Version control and collaboration", exact=True)).to_be_visible()
                page.get_by_role("button", name="Clear results").click()
                expect(page.get_by_role("heading", name="One practical next step")).to_have_count(0)
        assert requests == [resume_path]
        with page.expect_download() as download:
            page.get_by_role("link", name="Download ThinkGreen’s recommended CV template (Word)").click()
        assert sha256(download.value.path().read_bytes()).hexdigest() == TEMPLATE_HASH
        assert not unexpected, unexpected
        print(f"PASS {width}px: opt-in, correct file response, template download, no overflow or external call", flush=True)
        context.close()
