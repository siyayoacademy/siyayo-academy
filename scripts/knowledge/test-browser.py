"""Actual served-page acceptance test. Run only in an authorized checkout/server.
Requires Playwright Python and installed Chromium/Edge. No mocks.
"""
import argparse,json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).parent; d=json.loads((p.parent.parent/'knowledge/sector-projection.json').read_text(encoding='utf-8'));ap=argparse.ArgumentParser();ap.add_argument('--url',required=True,help='Authorized local URL ending in /knowledge/');ap.add_argument('--executable',default=None);ap.add_argument('--channel',default=None,help='e.g. msedge');ap.add_argument('--output-dir',type=Path,default=p.parent.parent/'test-results/knowledge');args=ap.parse_args();base=args.url.rstrip('/')+'/';checks={};p=args.output_dir;p.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
 opts={'args':['--no-sandbox']};
 if args.executable:opts['executable_path']=args.executable
 if args.channel:opts['channel']=args.channel
 b=w.chromium.launch(**opts);page=b.new_page(viewport={'width':1280,'height':800});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def visit(q):page.goto(base+'?'+q,wait_until='domcontentloaded');page.wait_for_selector('#sectors button')
 n=m=0
 for lang in ['en','es','pt']:
  for s in d['sectors']:
   q='sector='+s['id']+'&lang='+lang;visit(q);assert page.locator('html').get_attribute('lang')==lang;assert page.locator('#heading').inner_text()==s['id']+' · '+s['label'][lang];assert page.locator('#units button').count()==len(s['units']);assert page.locator('#destinations span').count()==len(s['destinations'])
   unit_label={'en':('Editorial unit','Editorial units'),'es':('Unidad editorial','Unidades editoriales'),'pt':('Unidade editorial','Unidades editoriais')}[lang][len(s['units'])!=1]
   assert page.locator('#meta').inner_text().startswith(s['root']+' · '+str(len(s['units']))+' '+unit_label+' · ')
   n+=1
   for u in s['units']:
    visit(q+'&unit='+u);selected=page.locator('#units button[aria-current=true]');expected=u+' · '+d['units'][u]['title'];assert selected.text_content().startswith(expected),repr((q,u,selected.text_content(),expected));assert selected.inner_text().startswith(re.sub(r'\s+',' ',expected)),repr((q,u,selected.inner_text(),expected));m+=1
 checks.update(sector_language=n,unit_language=m)
 invalid=['sector=K99','sector=K02&unit=MR-001','sector=K02&lang=xx','sector=K02&sector=K03','sector=K02&next=https://example.com','sector=','sector=K02&unit=','sector=K02&lang=','sector=K02&unit=MR-006&unit=MR-007']
 for q in invalid:visit(q);assert page.locator('#units button').count()==0;assert page.locator('#notice').inner_text()
 checks['invalid_routes_rejected']=len(invalid)
 visit('sector=K02&lang=pt');page.locator('#units button').first.press('Enter');assert 'unit=MR-006' in page.url;page.locator('#next').click();assert 'sector=K03' in page.url;page.locator('#back').click();page.wait_for_url('**/*unit=MR-006');assert page.locator('#units button[aria-current=true]').count()==1;page.reload();page.wait_for_selector('#units button[aria-current=true]');assert 'unit=MR-006' in page.url;checks['real_history_and_reload']='PASS'
 page.locator('#langs button[data-lang=en]').click();assert page.locator('#pageTitle').inner_text()=='Knowledge Navigator';assert 'unit=MR-006' in page.url;checks['language_selection']='PASS'
 layouts=0
 for width,height in [(360,800),(844,390),(1280,800)]:
  page.set_viewport_size({'width':width,'height':height})
  for lang in ['en','es','pt']:
   for s in d['sectors']:
    visit('sector='+s['id']+'&lang='+lang);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert page.evaluate("[...document.querySelectorAll('#sectors button,#units button')].every(b=>b.getBoundingClientRect().height>=44)");layouts+=1
  visit('sector=K02&unit=MR-006&lang=pt');page.screenshot(path=str(p/f'preview-real-{width}.png'),full_page=True)
 checks['layout_sector_language_viewports']=layouts;assert not errors,errors;checks['browser_page_errors']=len(errors);b.close()
 checks['scope']='Actual server page; no mocks';(p/'real-browser-validation.json').write_text(json.dumps(checks,indent=2)+'\n');print(checks)
