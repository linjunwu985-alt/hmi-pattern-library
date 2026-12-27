"""Validate the static pattern graph before publication. Python 3.9+."""
from pathlib import Path
import json

root = Path(__file__).parent / 'data'
patterns, lib = (json.loads((root / (name + '.json')).read_text(encoding='utf8'))
                 for name in ('patterns', 'library'))
def ids(rows, key):
    values = {r[key] for r in rows}
    assert len(values) == len(rows), key + ' duplicate'
    return values

nodes = {'Pattern': ids(patterns, 'Pattern_ID'), 'Component': set(lib['components']),
         'Screen': {'仪表','HUD','中控','副驾屏','后排屏','手机','智能手表'},
         'DomainState': {p['Pattern_ID'] + ':' + s for p in patterns
                         for s in (p.get('domain_state_machine') or {}).get('states', [])}}
for kind, key in [('Case','cases'),('Flow','flows'),('State','states'),('Error','errors')]:
    nodes[kind] = ids(lib[key], kind+'_ID')
sources = ids(lib['sources'], 'Source_ID')
assert all(c['source_id'] in sources for c in lib['cases'])
for p in patterns:
    i = p['Pattern_ID']
    assert set(p) >= set(patterns[0]), i
    assert len(p['paths']) == 5 and all(p['paths'].values()), i
    assert ids(p['states'],'State_ID') == nodes['State'], i
    assert len(ids(p['exceptions'],'Error_ID') & nodes['Error']) >= 9, i
    assert len(ids(p['checklist'],'Check_ID')) == 15, i
    assert len(p['driving_context']) >= 6 and len(p['multimodal']) >= 5, i
    assert p['human_factors']['risk_level'] in ['L0','L1','L2','L3'], i
    for field, kind in [('flow_template_ids','Flow'),('related_pattern_ids','Pattern'),
                        ('component_ids','Component'),('screens','Screen')]:
        assert set(p[field]) <= nodes[kind], (i,field)
    assert set(p['provenance']['public_case_ids']) <= nodes['Case'], i
    if i.startswith('AGT-'):
        assert all(p['agent_state'][k] for k in ('UI','voice','motion','feedback','user_control','failure_recovery')), i
for r in lib['projects'] + lib['globalSources']:
    assert r['patterns'] and set(r['patterns']) <= nodes['Pattern'], r['url']
for edge in lib['edges']:
    for side in ('from','to'):
        assert edge[side+'_id'] in nodes[edge[side+'_type']], edge
print('OK', len(patterns), 'patterns,',len(lib['edges']),'relations,',len(sources)+len(lib['globalSources']),'references,',len(lib['projects']),'projects')
