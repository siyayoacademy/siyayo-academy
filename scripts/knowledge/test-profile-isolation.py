"""Read-only NAV flow alongside live canonical profile owners; synthetic data only.
Does not claim cross-document persistence of Explorer's in-memory profile sources.
"""
import argparse,json,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--url',required=True);ap.add_argument('--fixtures',type=Path,required=True);ap.add_argument('--output',type=Path,required=True);a=ap.parse_args();base=a.url.rstrip('/')+'/';fixtures=json.loads(a.fixtures.read_text(encoding='utf-8'))['profiles'];report={'checks':[],'writes':[],'scope':'Real Explorer profile source owners retained in their tab; Navigator/chapter reload and audio in separate study tab. No author profile, no new persistence or session store.'}
cases=json.loads((Path(__file__).parent/'connection-cases.json').read_text(encoding='utf-8'))

def read(p):return p.evaluate('()=>({profile:SIYAYOVerbExplorerAdaptiveProfileSource.getProfile(),evidence:SIYAYOVerbExplorerAdaptiveEvidenceProfileSource.getProfile()})')
with sync_playwright() as w:
 b=w.chromium.launch();c=b.new_context();
 def guard(route):
  if route.request.method not in ['GET','HEAD','OPTIONS']:report['writes'].append(route.request.url);route.abort()
  else:route.continue_()
 c.route('**/*',guard)
 try:
  owner=c.new_page();owner.goto(base+'verb-explorer.html?mode=experience&experience=having-dinner');owner.wait_for_function('!!window.SIYAYOVerbExplorerAdaptiveProfileSource && !!window.SIYAYOVerbExplorerAdaptiveEvidenceProfileSource && !!window.AdaptiveEvidenceProfile')
  for fixture in fixtures:
   validation=owner.evaluate('''f=>{const result=GreenPassProfile.evaluateContract(f.context.passContract,f.context.evidencePackets);if(result.status!=='GREEN_PASS')throw Error('Invalid fixture');SIYAYOVerbExplorerAdaptiveProfileSource.adopt(f.profile);const e=AdaptiveEvidenceProfile.createProfile(f.profile.id);AdaptiveEvidenceProfile.record(e,{source:'canonical-WHY-test-fixture',status:'observed'},{assessmentScope:f.scope,evidencePackets:f.context.evidencePackets});SIYAYOVerbExplorerAdaptiveEvidenceProfileSource.adopt(e);return {status:result.status,packets:f.context.evidencePackets.length}}''',fixture)
   assert validation=={'status':'GREEN_PASS','packets':3};before=read(owner);assert before['evidence']['observations']
   for case in cases:
    p=c.new_page();p.add_init_script('window.__speechCount=0;const real=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{__speechCount++;real(u)};')
    p.goto(base+'knowledge/?sector='+case['sector']+'&unit='+case['unit']+'&lang='+fixture['language']);p.locator('#connection-'+case['sector']+'-chapters').press('Enter');p.locator('.chapter-title').wait_for();p.locator('#playPauseButton').click();p.wait_for_function('__speechCount>0');p.evaluate('speechSynthesis.cancel()');assert read(owner)==before
    p.reload();p.locator('.chapter-title').wait_for();p.locator('#knowledgeReturn').press('Enter');p.locator('#connection-'+case['sector']+'-chapters').wait_for();assert read(owner)==before
    p.locator('#language-'+({'en':'es','es':'pt','pt':'en'}[fixture['language']])).click();assert read(owner)==before
    assert p.evaluate('typeof window.SIYAYOVerbExplorerAdaptiveProfileSource')=='undefined';assert all(x not in p.url for x in ['learner-','evidence','skill','session','assessment'])
    report['checks'].append({'sector':case['sector'],'unit':case['unit'],'language':fixture['language'],'valid_contract':validation,'semantic_profile_equality':True,'evidence_profile_nonempty':True,'cross_language_no_transfer':True,'navigation_audio_reload_return':'PASS'});p.close()
  assert not report['writes'];report['status']='PASS'
 except Exception:report['status']='FAIL';report['failure']=traceback.format_exc()
 finally:b.close();a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps(report,ensure_ascii=False,indent=2))
assert report['status']=='PASS'
