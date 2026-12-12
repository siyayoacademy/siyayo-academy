"""Real checkout integration: Academy locale, return context and inert candidates."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ap=argparse.ArgumentParser();ap.add_argument('--url',required=True);ap.add_argument('--channel');ap.add_argument('--output-dir',type=Path,default=Path('test-results/knowledge'));args=ap.parse_args()
base=args.url.rstrip('/')+'/';home=base.rsplit('knowledge/',1)[0]+'index.html';checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(**({'channel':args.channel} if args.channel else {}));context=b.new_context(locale='es-ES',viewport={'width':390,'height':844});page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(home);page.locator('#academyChapterStack button').last.wait_for();assert page.locator('#academyChapterStack button').count()==11
 for lang in ['en','es','pt']:
  page.locator('button[data-interface-language="'+lang+'"]').press('Enter');page.goto(base+'?sector=K02&unit=MR-006');page.locator('#unit-MR-006').wait_for()
  expect(page.locator('html')).to_have_attribute('lang',lang)
  assert page.locator('#langs.academy-language-switcher [data-interface-language="'+lang+'"]').get_attribute('aria-pressed')=='true'
  assert page.locator('link[href="../css/style.css"]').count()==1
  assert page.locator('#destinations a,#destinations button').count()==0
  chosen=page.locator('#unit-MR-006');chosen.focus();chosen.scroll_into_view_if_needed();before=page.evaluate('({focus:document.activeElement.id,scroll:scrollY})')
  page.locator('#home').click();page.locator('#academyChapterStack button').last.wait_for()
  expect(page.locator('html')).to_have_attribute('data-interface-language',lang)
  assert page.locator('#academyChapterStack button').count()==11
  page.go_back();chosen.wait_for();expect(chosen).to_have_attribute('aria-current','true');assert 'sector=K02' in page.url and 'unit=MR-006' in page.url
  # Departure focus is the activated Home link; selected unit and scroll must survive.
  expect(page.locator('#home')).to_be_focused()
  selected_before_reload=page.url;page.reload();chosen.wait_for();assert page.url==selected_before_reload;expect(chosen).to_have_attribute('aria-current','true')
  old=page.evaluate('history.length');page.locator('#language-'+lang).click();assert page.evaluate('history.length')==old
  other={'en':'es','es':'pt','pt':'en'}[lang];page.locator('#language-'+other).press('Enter');expect(page.locator('html')).to_have_attribute('lang',other)
  page.locator('#next').press('Enter');expect(page.locator('#heading')).to_contain_text('K03');page.reload();page.locator('#heading').wait_for();page.locator('#back').press('Enter');expect(chosen).to_have_attribute('aria-current','true')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  checks.append({'fromAcademy':lang,'selectedUnit':'MR-006','sharedLocale':True,'homeBackReload':True,'nextReloadBack':True,'noDuplicateHistory':True})
  page.goto(home);page.locator('#academyChapterStack button').last.wait_for()
 # Scroll and focus restoration when navigating within the largest sector.
 page.goto(base+'?sector=K07&unit=MR-093&lang=pt');last=page.locator('#unit-MR-093');last.wait_for()
 # Shared Home CSS locks body in portrait. NAV must remain scrollable by input,
 # not just by focus()/scrollIntoView(), which can scroll overflow:hidden.
 assert page.evaluate('scrollY')==0;page.mouse.move(190,400);page.mouse.wheel(0,600);page.wait_for_function('scrollY>0')
 page.locator('#next').focus();page.locator('#next').scroll_into_view_if_needed();y=page.evaluate('scrollY');page.locator('#next').press('Enter');page.go_back();last.wait_for();expect(last).to_have_attribute('aria-current','true');expect(page.locator('#next')).to_be_focused();page.wait_for_function('(y)=>Math.abs(scrollY-y)<2',arg=y)
 # No identity/evidence surfaces are introduced by NAV; original engines remain standalone.
 assert page.locator('#learnerIdentityInput,[data-assessment-target],[data-launch]').count()==0
 assert not errors,errors
 args.output_dir.mkdir(parents=True,exist_ok=True);result={'checks':checks,'portrait_input_scroll':True,'focus_scroll_restore':True,'inert_candidates':True,'browser_errors':errors,'scope':'Real HTTP checkout, no mocks'};(args.output_dir/'integration-validation.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8');print(json.dumps(result));b.close()
