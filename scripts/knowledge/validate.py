from pathlib import Path
import json,copy
from jsonschema import Draft202012Validator
p=Path(__file__).parent
read=lambda f:json.loads((p/f).read_text(encoding='utf-8'))
schema=read('sector-projection.schema.json'); data=json.loads((p.parent.parent/'knowledge/sector-projection.json').read_text(encoding='utf-8'))
Draft202012Validator.check_schema(schema); v=Draft202012Validator(schema)
def validate(d):
 v.validate(d); ss=d['sectors']; ids=[s['id'] for s in ss]; refs=[u for s in ss for u in s['units']]
 assert len(ids)==len(set(ids))==20 and set(ids)=={f'K{i:02}' for i in range(1,21)}
 assert len({s['root'] for s in ss})==20
 assert len(refs)==len(set(refs))==113 and set(refs)==set(d['units'])
 assert all(d['units'][u]['sector']==s['id'] for s in ss for u in s['units'])
 assert all(len({x['surface'] for x in s['destinations']})==len(s['destinations']) for s in ss)
validate(data)
for name,mut in [('duplicate sector',lambda d:d['sectors'][1].update(id='K01')),('cross-sector unit',lambda d:d['units']['MR-006'].update(sector='K01')),('launch enabled',lambda d:d['sectors'][0]['destinations'][0].update(launch=True)),('unknown surface',lambda d:d['sectors'][0]['destinations'][0].update(surface='unknown'))]:
 d=copy.deepcopy(data);mut(d)
 try:validate(d)
 except Exception:print('PASS reject',name)
 else:raise RuntimeError(name)
print('PASS schema and semantic checks')
