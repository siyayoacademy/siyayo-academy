"""Generate the public projection from an exact NAV-01 registry exported from Git.
Usage: python generate-projection.py /path/to/NAV-01.json --output sector-projection.json
No remote operations; reject unexpected source blob by default.
"""
import argparse,hashlib,json
from pathlib import Path
from jsonschema import Draft202012Validator
p=Path(__file__).parent
ap=argparse.ArgumentParser();ap.add_argument('registry',type=Path);ap.add_argument('--output',type=Path,required=True);args=ap.parse_args()
raw=args.registry.read_bytes();blob=hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()
pin=json.loads((p/'source-pin.json').read_text(encoding='utf-8'))
expected=pin['blob']
if blob!=expected: raise SystemExit(f'PERAI: unexpected NAV-01 blob {blob}; expected {expected}; review source change before projecting.')
r=json.loads(raw);labels=json.loads((p/'sector-labels.json').read_text(encoding='utf-8'))
assert r['id']=='NAV-01-KNOWLEDGE-SECTOR-REGISTRY'
assert set(labels)=={s['id'] for s in r['sectors']}
assert r['version']=='1.2.0' and r['history'][0]['blob']==pin['previous_blob']
assert all(r['unit_lookup'][f'MR-{n}']['review_status']=='NOT_VERIFIED' and r['unit_lookup'][f'MR-{n}']['human_homologation'] is False for n in range(104,113))
proj={'version':'0.3.0','source':{'ref':pin['ref'],'blob':blob,'projection':'Generated directly from verified NAV-01 Git blob; nine individually author-approved introductory connections; no editorial completion or assessment authority.'},'sectors':[{'id':s['id'],'root':s['root_id'],'label':labels[s['id']],'units':s['unit_ids'],'destinations':[{'surface':d['surface'],'target':d['target'],'launch':d['launch_authorized'],**({'unit':d['unit']} if 'unit' in d else {})} for d in s['destinations']]} for s in r['sectors']],'units':{k:{'sector':u['sector'],'title':u['title'],'page':u['printed_index_page'],'review':u['review_status']} for k,u in r['unit_lookup'].items()}}
Draft202012Validator(json.loads((p/'sector-projection.schema.json').read_text(encoding='utf-8'))).validate(proj)
ss=proj['sectors'];refs=[u for s in ss for u in s['units']];assert len({s['id'] for s in ss})==len({s['root'] for s in ss})==20
assert len(refs)==len(set(refs))==113 and set(refs)==set(proj['units'])
assert all(proj['units'][u]['sector']==s['id'] for s in ss for u in s['units'])
assert sum(len(s['destinations']) for s in ss)==65
assert all(len({d['surface'] for d in s['destinations']})==len(s['destinations']) for s in ss)
args.output.write_text(json.dumps(proj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n');print('PASS generated verified NAV-01 projection:',blob)
