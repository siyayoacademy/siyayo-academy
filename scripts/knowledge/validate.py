"""Strict NAV projection validation with independent canonical test identities."""
from pathlib import Path
import json, copy, argparse
from jsonschema import Draft202012Validator, ValidationError
p=Path(__file__).parent
read=lambda f:json.loads((p/f).read_text(encoding='utf-8'))
schema=read('sector-projection.schema.json'); cases=read('connection-cases.json')
Draft202012Validator.check_schema(schema); v=Draft202012Validator(schema)

def validate(data):
 v.validate(data); ss=data['sectors']; ids=[s['id'] for s in ss]; refs=[u for s in ss for u in s['units']]
 assert len(ids)==len(set(ids))==20 and set(ids)=={f'K{i:02}' for i in range(1,21)}
 assert len({s['root'] for s in ss})==20
 assert len(refs)==len(set(refs))==113 and set(refs)==set(data['units'])
 assert all(data['units'][u]['sector']==s['id'] for s in ss for u in s['units'])
 assert all(len({x['surface'] for x in s['destinations']})==len(s['destinations']) for s in ss)
 assert sum(len(s['destinations']) for s in ss)==65
 active=[(s['id'],s['root'],d['surface'],d['target'],d.get('unit')) for s in ss for d in s['destinations'] if d['launch']]
 assert active==[(c['sector'],c['root'],'chapters',c['chapter'],c['unit']) for c in cases]
 assert sum(d['target'] is None for s in ss for d in s['destinations'])==56
 assert all(data['units'][c['unit']]['review']=='NOT_VERIFIED' for c in cases)

def negatives(data):
 for c in cases:
  i=next(i for i,s in enumerate(data['sectors']) if s['id']==c['sector'])
  mutations=[
   ('root',lambda d:d['sectors'][i].update(root='ROOT-999'),'const',['sectors',i,'root']),
   ('unit',lambda d:d['sectors'][i].update(units=['MR-113']),'const',['sectors',i,'units']),
   ('target',lambda d:d['sectors'][i]['destinations'][0].update(target='not-authorized'),'oneOf',['sectors',i,'destinations',0]),
   ('missing authorization',lambda d:d['sectors'][i]['destinations'][0].update(launch=False),'contains',['sectors',i,'destinations']),
   ('borrowed identity',lambda d:d['sectors'][i]['destinations'][0].update(unit='MR-113'),'oneOf',['sectors',i,'destinations',0]),
   ('null target activated',lambda d:d['sectors'][i]['destinations'][1].update(launch=True),'oneOf',['sectors',i,'destinations',1])]
  for name,mut,keyword,path in mutations:
   d=copy.deepcopy(data);mut(d);errors=list(v.iter_errors(d))
   assert any(e.validator==keyword and list(e.path)==path for e in errors),(c['sector'],name,[(e.validator,list(e.path)) for e in errors])
   print('PASS reject',c['sector'],name,'by',keyword,path)
  d=copy.deepcopy(data);d['units'][c['unit']]['review']='REVIEWED'
  try:validate(d)
  except AssertionError:print('PASS reject editorial completion',c['unit'])
  else:raise AssertionError('Editorial completion accepted')
 for name,mut in [('duplicate sector',lambda d:d['sectors'][1].update(id='K01')),('cross-sector unit',lambda d:d['units']['MR-006'].update(sector='K01')),('launch elsewhere',lambda d:d['sectors'][0]['destinations'][0].update(launch=True)),('unknown surface',lambda d:d['sectors'][0]['destinations'][0].update(surface='unknown'))]:
  d=copy.deepcopy(data);mut(d)
  try:validate(d)
  except (ValidationError,AssertionError):print('PASS reject',name)
  else:raise AssertionError(name)

if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--projection',type=Path,default=p.parent.parent/'knowledge/sector-projection.json');a=ap.parse_args()
 data=json.loads(a.projection.read_text(encoding='utf-8'));validate(data);negatives(data)
 print('PASS strict schema and semantic checks:',a.projection)
