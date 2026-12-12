import contextlib
from datetime import datetime,timezone
import io
import json
from pathlib import Path
import sys
import subprocess
import tempfile
import unittest
from scripts import kit

class TestKit(unittest.TestCase):
    def test_structure(self):
        with contextlib.redirect_stdout(io.StringIO()): self.assertEqual(kit.doctor(),0)
    def test_clock(self):
        t0='2026-12-12T09:00:00-03:00'
        info=kit.clock_info(t0,240,datetime(2026,12,12,14,0,tzinfo=timezone.utc))
        self.assertEqual(info['remaining_minutes'],120)
        self.assertEqual(info['next_gate'][0],160)
        self.assertEqual(kit.clock_info(t0,240,datetime(2026,12,12,16,0,tzinfo=timezone.utc))['state'],'ENDED')
        with self.assertRaises(ValueError): kit.clock_info('2026-12-12T09:00:00')
    def test_verify_pass_fail_timeout(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d); p=root/'checks.json'; p.write_text(json.dumps({'checks':[
                {'name':'success','argv':[sys.executable,'-c','print(123)'],'timeout_seconds':2},
                {'name':'failure','argv':[sys.executable,'-c','raise SystemExit(3)'],'timeout_seconds':2},
                {'name':'slow','argv':[sys.executable,'-c','import time;time.sleep(2)'],'timeout_seconds':0.1}]}))
            with contextlib.redirect_stdout(io.StringIO()): code, report=kit.verify(root,p,'T01',5)
            self.assertEqual(code,1); self.assertEqual([x['status'] for x in report['checks']],['PASS','FAIL','TIMEOUT'])
            self.assertEqual(report['checks'][1]['exit_code'],3)
            self.assertEqual(len(list(root.glob('.engineering/local/verification/*/report.json'))),1)
    def test_reject_empty_and_outside(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d); p=root/'checks.json'; p.write_text('{"checks": []}')
            with self.assertRaises(ValueError): kit.load_checks(root,p)
            p.write_text(json.dumps({'checks':[{'name':'bad','argv':['test'],'cwd':'..'}]}))
            with self.assertRaises(ValueError): kit.load_checks(root,p)
    def test_export(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d); s=root/'.claude/skills/example/SKILL.md'; s.parent.mkdir(parents=True)
            s.write_text('---\nname: example\ndescription: example\ndisable-model-invocation: true\n---\n\n$ARGUMENTS',encoding='utf-8')
            with contextlib.redirect_stdout(io.StringIO()): self.assertEqual(kit.export_codex(root),0)
            out=(root/'.agents/skills/example/SKILL.md').read_text(encoding='utf-8')
            self.assertNotIn('disable-model-invocation',out); self.assertNotIn('$ARGUMENTS',out)
            with self.assertRaises(ValueError): kit.export_codex(root)

    def test_clock_before_start(self):
        info=kit.clock_info('2026-12-12T09:00:00-03:00',240,datetime(2026,12,12,11,0,tzinfo=timezone.utc))
        self.assertEqual(info['remaining_minutes'],240)
        self.assertEqual(info['state'],'NOT_STARTED')

    def test_example_rejected(self):
        with self.assertRaises(ValueError):
            kit.load_checks(kit.ROOT,kit.ROOT/'.engineering/checks.example.json')

    def test_budget_not_finite(self):
        with self.assertRaises(ValueError):
            kit.verify(kit.ROOT,kit.ROOT/'.engineering/checks.example.json','T01',float('nan'))

    def test_candidate_validation(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            def git(*args):
                return subprocess.check_output(['git','-C',str(root),*args],text=True,stderr=subprocess.DEVNULL).strip()
            git('init'); git('config','user.name','Kit Test'); git('config','user.email','test@example.invalid')
            (root/'.gitignore').write_text('.engineering/local/\n')
            (root/'product.txt').write_text('original')
            p=root/'checks.json'
            p.write_text(json.dumps({'checks':[{'name':'product-test','argv':[sys.executable,'-c','print(123)']}]}))
            git('add','.'); git('commit','-m','base'); sha=git('rev-parse','HEAD')
            with contextlib.redirect_stdout(io.StringIO()): code,report=kit.verify(root,p,'final',5,sha)
            self.assertEqual(code,0); self.assertEqual(report['candidate_status'],'PASS'); self.assertEqual(len(report['config_sha256']),64)
            with self.assertRaises(ValueError): kit.verify(root,p,'final',5,'0'*40)
            (root/'product.txt').write_text('dirty')
            with self.assertRaises(ValueError): kit.verify(root,p,'final',5,sha)
            git('restore','product.txt')
            p.write_text(json.dumps({'checks':[{'name':'mutator','argv':[sys.executable,'-c',"from pathlib import Path; Path('product.txt').write_text('changed')"]}]}))
            git('add','checks.json'); git('commit','-m','mutator'); sha=git('rev-parse','HEAD')
            with contextlib.redirect_stdout(io.StringIO()): code,report=kit.verify(root,p,'final',5,sha)
            self.assertEqual(code,1); self.assertEqual(report['candidate_status'],'FAIL'); self.assertEqual(report['command_status'],'PASS')

if __name__=='__main__': unittest.main()
