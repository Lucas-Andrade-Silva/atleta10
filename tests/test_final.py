"""V4 regression tests with synthetic fixtures; no Claude, network or real contest code."""
import contextlib
import copy
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from scripts import kit


def git(root,*args):
    return subprocess.check_output(['git','-C',str(root),*args],text=True,stderr=subprocess.DEVNULL).strip()


def fixture(root):
    git(root,'init','-b','main'); git(root,'config','user.name','Fixture'); git(root,'config','user.email','fixture@example.invalid')
    (root/'product.txt').write_text('baseline\n')
    cfg=root/'checks.json'
    cfg.write_text(json.dumps({'checks':[
        {'name':'first','argv':[sys.executable,'-c','print(1)']},
        {'name':'second','argv':[sys.executable,'-c','print(2)']}]}))
    git(root,'add','.'); git(root,'commit','-m','baseline')
    return cfg,git(root,'rev-parse','HEAD')


class TestFinal(unittest.TestCase):
    def test_separate_workspace_and_gate_config_binding(self):
        with tempfile.TemporaryDirectory() as a, tempfile.TemporaryDirectory() as b:
            root,out=Path(a),Path(b); cfg,sha=fixture(root)
            with contextlib.redirect_stdout(io.StringIO()): code,report=kit.verify(root,cfg,'final',15,sha,output_root=out)
            self.assertEqual(code,0); self.assertEqual(git(root,'status','--porcelain'),'')
            self.assertFalse((root/'.engineering').exists()); self.assertEqual(len(list(out.glob('.engineering/local/verification/*/report.json'))),1)
            ledger={'candidate_sha':sha,'rubric_confirmed':True,'required':['R01'],'evidence':[{'requirement':'R01','sha':sha,'status':'PASS','owner':'DEV-1','reviewer':'DEV-4','reference':'fixture'}]}
            self.assertEqual(kit.gate_check(root,ledger,report)['status'],'PASS')
            variants=[lambda r:r.pop('config_path'),lambda r:r.update(config_sha256='0'*64),lambda r:r.update(config_path='../checks.json'),lambda r:r.update(config_path=str(cfg)),lambda r:r['checks'].pop(),lambda r:r['checks'][0].update(argv=['echo','false']),lambda r:r['checks'][0].update(cwd='elsewhere'),lambda r:r['checks'][0].update(name='fake'),lambda r:r['checks'].reverse()]
            for i,mutation in enumerate(variants):
                with self.subTest(i=i):
                    rep=copy.deepcopy(report); mutation(rep)
                    self.assertEqual(kit.gate_check(root,ledger,rep)['status'],'FAIL')

    def test_root_guard_and_bad_cwd(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d); cfg,_=fixture(root); child=root/'child'; child.mkdir()
            with self.assertRaises(ValueError): kit.repository_root(child)
            cfg.write_text(json.dumps({'checks':[{'name':'x','argv':['echo'],'cwd':None}]}))
            with self.assertRaises(ValueError): kit.load_checks(root,cfg)

    def test_four_clone_integration_smoke(self):
        with tempfile.TemporaryDirectory() as d:
            base=Path(d); seed=base/'seed'; seed.mkdir(); cfg,_=fixture(seed)
            remote=base/'remote.git'
            subprocess.run(['git','clone','--bare',str(seed),str(remote)],check=True,capture_output=True)
            clones=[]
            for i in range(1,5):
                dest=base/f'dev-{i}'
                subprocess.run(['git','clone',str(remote),str(dest)],check=True,capture_output=True)
                git(dest,'config','user.name',f'Dev {i}'); git(dest,'config','user.email',f'dev{i}@example.invalid'); clones.append(dest)
            lead=clones[0]
            for i,dev in enumerate(clones,1):
                git(dev,'switch','-c',f'feat/t0{i}')
                (dev/f'module-{i}.txt').write_text(f'fixture-{i}\n')
                git(dev,'add',f'module-{i}.txt'); git(dev,'commit','-m',f'task {i}'); git(dev,'push','origin',f'feat/t0{i}')
            git(lead,'switch','main'); git(lead,'fetch','origin')
            for i in range(1,5): git(lead,'merge','--no-edit',f'origin/feat/t0{i}')
            git(lead,'push','origin','main'); sha=git(lead,'rev-parse','HEAD')
            for dev in clones[1:]:
                git(dev,'fetch','origin'); self.assertEqual(git(dev,'rev-parse','origin/main'),sha)
            self.assertEqual(len(list(lead.glob('module-*.txt'))),4)
            with contextlib.redirect_stdout(io.StringIO()): code,report=kit.verify(lead,lead/'checks.json','fixture',15,sha,output_root=base)
            self.assertEqual(code,0); self.assertEqual(report['candidate_sha'],sha)

    def test_native_skill_routing_and_manual_policy(self):
        root=kit.ROOT
        skills={p.parent.name:p for p in (root/'.claude/skills').glob('*/SKILL.md')}
        self.assertEqual(sum(kit.frontmatter(p)[0].get('disable-model-invocation')=='true' for p in skills.values()),8)
        loop=skills['competition-loop'].read_text()
        for name in ('ce-algorithm','ce-data-ai','ce-security','ce-reliability','ce-ux-eval','ce-release','ce-design','ce-context','ce-review','ce-verify','ce-research','ce-capability'):
            self.assertIn(name,loop); self.assertIn(name,skills)
        for p in (root/'.claude/agents').glob('*.md'):
            self.assertEqual(kit.frontmatter(p)[0]['tools'],'Read, Grep, Glob, WebSearch, WebFetch' if p.stem in {'ce-domain-researcher','ce-benchmark-researcher','ce-method-researcher'} else 'Read, Grep, Glob')
