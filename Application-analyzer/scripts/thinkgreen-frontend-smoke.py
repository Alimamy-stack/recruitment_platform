import base64, functools, http.server, json, os, threading, time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
class SPA(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlparse(self.path).path in ['/profile','/browse-jobs','/login']: self.path='/index.html'
        return super().do_GET()
    def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SPA,directory=os.path.abspath('dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
user={'user_id':42,'first_name':'Test','last_name':'Candidate','email':'test@example.invalid','role':'job_seeker'}
enc=lambda d:base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip('=')
token=enc({'alg':'HS256'})+'.'+enc({'user_id':42,'exp':int(time.time())+600})+'.fixture'
sample='I made a content calendar for a recycling campaign. I plan to learn campaign analytics.'
jobs=[{'id':101,'title':'Marketing Assistant','description':'Draft campaign updates','job_type':'full_time','location':'Freetown','created_at':'2026-12-15'},
      {'id':102,'title':'Restoration Assistant','description':'Monitor native trees','job_type':'full_time','location':'Freetown','created_at':'2026-12-15'}]
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
    for width in [320,360,390,430,768,1024,1440]:
        ctx=browser.new_context(viewport={'width':width,'height':860},service_workers='block')
        ctx.add_init_script('localStorage.setItem("accessToken",'+json.dumps(token)+');localStorage.setItem("user",'+json.dumps(json.dumps(user))+');')
        requests=[]
        def intercept(route):
            req=route.request
            if req.url.startswith(base+'/'): return route.continue_()
            if not req.url.startswith('https://api.thinkgreenafrikasl.org/'): return route.abort()
            requests.append((req.method,req.url,req.post_data))
            if req.method=='OPTIONS': payload={}
            elif '/auth/verify/' in req.url: payload={'valid':True}
            elif '/profile/job/seeker/' in req.url: payload=[dict(user,id=1,location='Freetown')]
            elif '/access/jobs/' in req.url: payload={'results':jobs}
            else: payload={}
            return route.fulfill(status=200,json=payload,headers={'access-control-allow-origin':base,'access-control-allow-headers':'*','access-control-allow-methods':'GET, OPTIONS','access-control-allow-credentials':'true'})
        ctx.route('**/*',intercept)
        page=ctx.new_page()
        page.goto(base+'/profile',wait_until='domcontentloaded')
        page.get_by_role('heading',name='Get skills suggestions').wait_for(timeout=7000)
        if width<1024:
            menu=page.get_by_role('button',name='Toggle job seeker menu')
            assert menu.get_attribute('aria-expanded')=='false'
            menu.click()
            assert menu.get_attribute('aria-expanded')=='true'
            assert page.locator('#tg-job-seeker-menu').is_visible()
            menu.click()
            assert menu.get_attribute('aria-expanded')=='false'
        page.get_by_label('Target role').select_option('marketing')
        page.get_by_label('Work sample or experience').fill(sample)
        page.get_by_role('button',name='Get suggestions').click()
        page.get_by_text('Campaign measurement',exact=True).wait_for()
        assert page.get_by_text('Campaign content',exact=True).is_visible()
        assert page.get_by_role('heading',name='One thing to try next').is_visible()
        sw=page.evaluate('document.documentElement.scrollWidth')
        assert sw<=width, f'sideways scroll {sw}px at {width}px'
        assert all(sample not in (body or '') for method,url,body in requests)
        if width==390:
            page.get_by_role('heading',name='Get skills suggestions').scroll_into_view_if_needed()
            page.screenshot(path='/tmp/ThinkGreen skills 390px.png')
        page.get_by_role('button',name='Clear',exact=True).click()
        assert page.get_by_label('Work sample or experience').input_value()==''
        assert not page.get_by_role('heading',name='One thing to try next').is_visible()
        if width==390:
            page.goto(base+'/browse-jobs',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Marketing Assistant').wait_for()
            search=page.get_by_placeholder('Search by job title or description...')
            search.fill('MARKETING')
            assert page.get_by_role('heading',name='Marketing Assistant').is_visible()
            assert not page.get_by_role('heading',name='Restoration Assistant').is_visible()
            search.fill('nonexistent')
            assert page.get_by_role('heading',name='No jobs found').is_visible()
        assert all(method in ['GET','OPTIONS'] for method,_,_ in requests)
        ctx.close()
        print('PASS',width,'px: loaded profile, recommendations, reset, no overflow or writes', flush=True)
    browser.close()
print('PASS fixture Browse Jobs keyword and empty-result states; no live API requests')
