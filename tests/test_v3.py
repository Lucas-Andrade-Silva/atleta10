import contextlib
from datetime import datetime, timezone, timedelta
import io
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
from scripts import kit


class TestV3(unittest.TestCase):
    def test_round_limits(self):
        start='2026-12-12T09:00:00-03:00'
        t0=datetime.fromisoformat(start)
        for elapsed, expected, mode in [(-1,0,'NOT_STARTED'),(0,7,'BUILD'),(8,0,'BUILD'),(40,25,'BUILD'),(193,0,'BUILD'),(195,22,'STABILIZE'),(220,17,'DELIVERY'),(240,0,'ENDED')]:
            with self.subTest(elapsed=elapsed):
                v=kit.round_info(start,25,240,t0+timedelta(minutes=elapsed))
                self.assertEqual(v['effective_minutes'],expected)
                self.assertEqual(v['mode'],mode)
        with self.assertRaises(ValueError): kit.round_info(start,float('nan'))
        with self.assertRaises(ValueError): kit.round_info(start,0)

    def fixture(self, root):
        def git(*args): return subprocess.check_output(['git','-C',str(root),*args],text=True,stderr=subprocess.DEVNULL).strip()
        git('init'); git('config','user.name','Fixture'); git('config','user.email','fixture@example.invalid')
        (root/'.gitignore').write_text('.engineering/local/\nignored.json\n')
        p=root/'checks.json'; p.write_text(json.dumps({'checks':[{'name':'smoke','argv':[sys.executable,'-c','print(123)']}]}))
        git('add','.'); git('commit','-m','fixture'); sha=git('rev-parse','HEAD')
        return git,p,sha

    def test_gate_end_to_end(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d); git,p,sha=self.fixture(root)
            with contextlib.redirect_stdout(io.StringIO()): code,report=kit.verify(root,p,'final',5,sha)
            self.assertEqual(code,0)
            ledger={'candidate_sha':sha,'rubric_confirmed':True,'required':['R01','R02'],'evidence':[
                {'requirement':rid,'status':'PASS','sha':sha,'owner':'DEV-1','reviewer':'DEV-4','reference':'verified fixture'} for rid in ('R01','R02')]}
            self.assertEqual(kit.gate_check(root,ledger,report)['status'],'PASS')
            import copy
            cases=[('missing',lambda l,r:l['evidence'].pop()),('duplicate',lambda l,r:l['evidence'].append(l['evidence'][0])),('stale',lambda l,r:l['evidence'][0].update(sha='0'*40)),('self_review',lambda l,r:l['evidence'][0].update(reviewer='DEV-1')),('unverified',lambda l,r:l['evidence'][0].update(status='NOT_VERIFIED')),('no_rubric',lambda l,r:l.update(rubric_confirmed=False)),('no_reference',lambda l,r:l['evidence'][0].update(reference='PENDENTE')),('failed_check',lambda l,r:r['checks'][0].update(status='FAIL')),('failed_report',lambda l,r:r.update(command_status='FAIL')),('unknown',lambda l,r:l['evidence'][0].update(requirement='R99')),('wrong_report_sha',lambda l,r:r.update(candidate_sha='0'*40))]
            for name,mut in cases:
                with self.subTest(name=name):
                    l=copy.deepcopy(ledger); rep=copy.deepcopy(report); mut(l,rep)
                    self.assertEqual(kit.gate_check(root,l,rep)['status'],'FAIL')
            git('commit','--allow-empty','-m','new candidate')
            self.assertEqual(kit.gate_check(root,ledger,report)['status'],'FAIL')

    def test_gate_rejects_malformed(self):
        self.assertEqual(kit.gate_check(kit.ROOT,[],{})['status'],'FAIL')
        for req in ([{}], [], ['R01','R01'], ['R1'], 'R01'):
            self.assertEqual(kit.gate_check(kit.ROOT,{'required':req}, {})['status'],'FAIL')

    def test_candidate_requires_tracked_configuration(self):
        with tempfile.TemporaryDirectory() as d, tempfile.TemporaryDirectory() as other:
            root=Path(d); git,p,sha=self.fixture(root)
            ignored=root/'ignored.json'; ignored.write_bytes(p.read_bytes())
            outside=Path(other)/'checks.json'; outside.write_bytes(p.read_bytes())
            for file in (ignored,outside):
                with self.subTest(file=file):
                    with self.assertRaises(ValueError): kit.verify(root,file,'final',5,sha)

    def test_all_skills_agents_and_links(self):
        root=kit.ROOT
        skills=list((root/'.claude/skills').glob('*/SKILL.md'))
        agents=list((root/'.claude/agents').glob('*.md'))
        self.assertEqual(len(skills),34); self.assertEqual(len(agents),17)
        for p in [root/'README.md',*list((root/'docs').glob('*.md'))]:
            for link in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
                if re.match(r'^(https?://|mailto:|#)',link): continue
                local=link.split('#')[0]
                if not local or '://' in local: continue
                self.assertTrue((p.parent/local).exists(),f'{p.name}: {link}')

if __name__=='__main__': unittest.main()
