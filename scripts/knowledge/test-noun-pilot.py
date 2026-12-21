"""Real HTTP NAV-03 acceptance; independent canonical connection fixtures, no learner profile."""
import argparse,json,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ap=argparse.ArgumentParser();ap.add_argument('--sectors',default='',help='Explicit subset for delimited regression; default all nine');ap.add_argument('--url',required=True);ap.add_argument('--output-dir',type=Path,required=True);args=ap.parse_args();base=args.url.rstrip('/')+'/';out=args.output_dir;out.mkdir(parents=True,exist_ok=True)
cases=json.loads((Path(__file__).parent/'connection-cases.json').read_text(encoding='utf-8'))
if args.sectors:
 selected=args.sectors.split(',');assert set(selected)<=set(c['sector'] for c in cases);cases=[c for c in cases if c['sector'] in selected]
r={'pilot':[],'chapters':[],'negative':[],'data_failures':[],'page_errors':[],'blocked_writes':[]}
def stock(p):return p.evaluate('()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k!=="siyayo.interfaceLanguage"))')
def hit(p,selector):
 p.evaluate('document.fonts.ready')
 p.wait_for_function('''selector=>{const e=document.querySelector(selector),r=e.getBoundingClientRect();return [.2,.5,.8].every(x=>[.2,.5,.8].every(y=>{const h=document.elementFromPoint(r.x+r.width*x,r.y+r.height*y);return h===e||e.contains(h)}))}''',arg=selector,timeout=5000)
 return True
def ready(p,slug='nouns'):p.locator('.chapter-title').wait_for();p.wait_for_function('(slug)=>history.state?.nav03?.chapter===slug',arg=slug)
def guard(route):
 if route.request.method not in ['GET','HEAD','OPTIONS']:r['blocked_writes'].append(route.request.url);route.abort()
 else:route.continue_()
with sync_playwright() as w:
 b=w.chromium.launch();c=b.new_context(viewport={'width':1280,'height':900},has_touch=True,reduced_motion='reduce');c.route('**/*',guard)
 c.add_init_script('window.__navSpeech=[];const nativeSpeak=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{__navSpeech.push({lang:u.lang,text:u.text});return nativeSpeak(u)};')
 p=c.new_page();p.on('pageerror',lambda e:r['page_errors'].append(str(e)))
 try:
  for width,height,layout in [(390,844,'portrait'),(844,390,'landscape'),(1280,900,'desktop')]:
   p.set_viewport_size({'width':width,'height':height})
   for lang in ['en','es','pt']:
    for case in cases:
     origin=base+f"knowledge/?sector={case['sector']}&unit={case['unit']}&lang={lang}";p.goto(origin);link=p.locator('#connection-'+case['sector']+'-chapters');link.wait_for();assert p.locator('#destinations a').count()==1 and p.locator('#destinations span').count()==3
     link.focus();link.scroll_into_view_if_needed();before_scroll=p.evaluate('scrollY');before_storage=stock(p);link.press('Enter');ready(p,case['chapter'])
     assert p.locator('html').get_attribute('data-interface-language')==lang;assert ('chapter='+case['chapter']) in p.url
     assert case['sector'] in p.locator('#knowledgeReturn').inner_text() and case['unit'] in p.locator('#knowledgeReturn').inner_text()
     for sel in ['#knowledgeReturn','[data-chapter-floor="next"]','.academy-quick-link-primary']:assert hit(p,sel),(layout,lang,sel)
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
     p.screenshot(path=str(out/f"{case['sector']}-{layout}-{lang}.png"),full_page=True)
     next_label='QUESTION WORDS' if case['number']==10 else 'Chapter '+str(case['number']+1)
     p.locator('[data-chapter-floor="next"]').tap();expect(p.locator('.chapter-number')).to_have_text(next_label);assert hit(p,'[data-chapter-floor="previous"]');p.locator('[data-chapter-floor="previous"]').tap();expect(p.locator('.chapter-number')).to_have_text('Chapter '+str(case['number']))
     # Current reading position belongs to the browser entry, not an assessment store.
     p.locator('#nextButton').press('Enter');progress=p.locator('.chapter-progress').inner_text();p.locator('#nextButton').focus();p.reload();p.locator('.chapter-title').wait_for();expect(p.locator('.chapter-progress')).to_have_text(progress);expect(p.locator('#nextButton')).to_be_focused()
     p.locator('#playPauseButton').click();p.wait_for_function('__navSpeech.length>0');speech=p.evaluate('__navSpeech');assert all(x['lang'] and x['text'] for x in speech);p.evaluate('speechSynthesis.cancel()');assert stock(p)==before_storage
     p.go_back();link.wait_for();expect(link).to_be_focused();p.wait_for_function('(y)=>Math.abs(scrollY-y)<2',arg=before_scroll);assert p.url==origin
     p.go_forward();p.locator('.chapter-title').wait_for();expect(p.locator('.chapter-progress')).to_have_text(progress);p.locator('#knowledgeReturn').press('Enter');link.wait_for();expect(link).to_be_focused();assert p.url==origin and stock(p)==before_storage
     # New tab: no preceding origin entry, so the internal fallback restores MR and focus.
     q=c.new_page();q.goto(link.get_attribute('href'));ready(q,case['chapter'])
     # Exact authored text is an independent fixture for the mini-speaker check.
     chapter_data=json.loads((Path(__file__).parents[2]/case['path']).read_text(encoding='utf-8'))
     grammar=next(s for s in chapter_data['chapter']['sections'] if s['type']=='grammar')
     for _ in range(3):q.locator('#nextButton').press('Enter')
     q.locator('[data-grammar-tab="'+lang+'"]').press('Enter');q.evaluate('__navSpeech=[]')
     q.locator('[data-grammar-language="'+lang+'"] .grammar-example').first.press('Enter')
     expected=grammar['examples'][lang][0];expected=expected['text'] if isinstance(expected,dict) else expected
     q.wait_for_function('__navSpeech.length>0');mini=q.evaluate('__navSpeech');assert mini[0]['text']==expected and mini[0]['lang'].split('-')[0]==lang,(case['sector'],lang,mini,expected)
     q.evaluate('speechSynthesis.cancel();__navSpeech=[]');q.locator('[data-grammar-language="'+lang+'"] .grammar-definition').press('Enter');q.wait_for_function('__navSpeech.length>0');definition=q.evaluate('__navSpeech');assert definition[0]['text']==grammar['content'][lang] and definition[0]['lang'].split('-')[0]==grammar.get('speechLanguage',lang)
     q.evaluate('speechSynthesis.cancel()');assert stock(q)==before_storage
     q.locator('#knowledgeReturn').click();q.locator('#connection-'+case['sector']+'-chapters').wait_for();expect(q.locator('#connection-'+case['sector']+'-chapters')).to_be_focused();assert ('unit='+case['unit']) in q.url;q.close()
     r['pilot'].append({'sector':case['sector'],'unit':case['unit'],'chapter':case['chapter'],'lang':lang,'layout':layout,'entry_reload_history_return_focus_scroll':'PASS','touch_next_previous':'PASS','new_tab_fallback':'PASS','storage_unchanged':True,'speech_calls':speech,'mini_speaker':mini,'definition_speaker':definition})
   print('PASS pilot '+layout,flush=True)
  manifest=c.request.get(base+'data/academy.json').json();chapters=manifest['chapters']+manifest['extraModules'];assert len(chapters)==11
  for width,height,layout in [(390,844,'portrait'),(844,390,'landscape'),(1280,900,'desktop')]:
   p.set_viewport_size({'width':width,'height':height})
   for lang in ['en','es','pt']:
    for entry in chapters:
     p.goto(base);p.locator('button[data-interface-language="'+lang+'"]').press('Enter');p.locator('[data-academy-chapter="'+entry['slug']+'"]').press('Enter');p.locator('.chapter-title').wait_for();assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
     if layout=='landscape':
      for sel in ['[data-chapter-floor="next"]','[data-chapter-floor="previous"]']:
       if not p.locator(sel).is_disabled():assert hit(p,sel),(entry['slug'],lang,sel)
      assert hit(p,'.academy-quick-link-primary')
      reader=p.locator('.slide-content');p.evaluate('document.fonts.ready');reader.hover();p.mouse.wheel(0,250)
      if reader.evaluate('(e)=>e.scrollHeight>e.clientHeight+2'):p.wait_for_function('document.querySelector(".slide-content").scrollTop>0',timeout=3000)
     r['chapters'].append({'slug':entry['slug'],'lang':lang,'layout':layout,'loaded':True})
   print('PASS eleven chapters '+layout,flush=True)
  p.set_viewport_size({'width':844,'height':390});p.goto(base);p.locator('[data-academy-chapter="nouns"]').click();p.locator('.academy-quick-link-primary').tap();p.wait_for_url('**/verb-explorer.html?mode=experience');p.locator('#experienceView').wait_for();r['independent_experience_touch']='PASS'
  prefix='sector=K11&unit=MR-104&chapter=nouns&lang=en'
  bad=[prefix.replace('K11','K12'),prefix.replace('MR-104','MR-105'),prefix.replace('nouns','pronouns'),prefix.replace('nouns','absent'),prefix.replace('lang=en','lang=xx'),prefix+'&lang=pt',prefix+'&return=https://evil.example/',prefix+'&origin=//evil.example/',prefix.replace('&unit=MR-104',''),prefix.replace('nouns','null'),prefix+'&skill=what',prefix+'&root=ROOT-130']
  for case in cases[1:]:
   query=f"sector={case['sector']}&unit={case['unit']}&chapter={case['chapter']}&lang=en"
   bad.extend([query.replace(case['unit'],'MR-113'),query.replace(case['chapter'],'nouns'),query+'&lang=pt',query+'&nick=private',query.replace('lang=en','lang=xx'),query+'&return=https://evil.example/'])
  for query in bad:
   p.goto(base+'index.html?'+query);p.locator('.knowledge-entry-error').wait_for();assert p.locator('.chapter-view').count()==0;assert p.locator('#knowledgeReturn').get_attribute('href').startswith(base+'knowledge/');r['negative'].append(query)
  for path,mode in [('knowledge/sector-projection.json','404'),('knowledge/sector-projection.json','invalid-json'),('chapters/01-nouns/chapter.json','404'),('data/academy.json','404')]:
   pattern='**/'+path
   def fail(route):route.fulfill(status=404 if mode=='404' else 200,content_type='application/json',body='not-json')
   p.route(pattern,fail);p.goto(base+'index.html?'+prefix);p.locator('.knowledge-entry-error').wait_for();assert p.locator('.chapter-view').count()==0;p.unroute(pattern,fail);r['data_failures'].append({'path':path,'mode':mode,'safe_error':True})
  assert not r['page_errors'] and not r['blocked_writes'];r['status']='PASS'
 except Exception:r['status']='FAIL';r['failure']=traceback.format_exc();p.screenshot(path=str(out/'failure.png'),full_page=True)
 finally:
  b.close();(out/'result.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps({'status':r['status'],'pilot':len(r['pilot']),'chapters':len(r['chapters']),'negative':len(r['negative']),'failure':r.get('failure')},ensure_ascii=False),flush=True)
assert r['status']=='PASS'
