"""Testes estruturais de roteamento, não chamadas reais de modelo."""
import json
import unittest
from scripts import kit

class TestModelRouting(unittest.TestCase):
    def test_agents(self):
        for p in (kit.ROOT/'.claude/agents').glob('*.md'):
            f,_=kit.frontmatter(p)
            self.assertIn(f.get('model'), {'haiku','sonnet','opus'})
            self.assertIn(f.get('effort'), {'low','medium','high'})
        for name,model in [('ce-explorer','haiku'),('ce-architect','opus'),('ce-security-reviewer','opus'),('ce-domain-researcher','sonnet')]:
            self.assertEqual(kit.frontmatter(kit.ROOT/'.claude/agents'/f'{name}.md')[0]['model'],model)

    def test_commands_and_permissions(self):
        for p in (kit.ROOT/'.claude/skills').glob('competition-*/SKILL.md'):
            f,_=kit.frontmatter(p)
            self.assertIn(f.get('model'), {'sonnet','opus'})
            self.assertIn(f.get('effort'), {'medium','high'})
            self.assertEqual(f.get('disable-model-invocation'),'true')
        cfg=json.loads((kit.ROOT/'.claude/settings.json').read_text())
        self.assertEqual(cfg['model'],'sonnet')
        self.assertEqual(cfg['effortLevel'],'medium')
        self.assertEqual(cfg['permissions']['defaultMode'],'default')
        for rule in cfg['permissions']['allow']:
            self.assertNotIn('*',rule)
            self.assertNotIn('npm run',rule)
            self.assertNotIn('npx',rule)
        self.assertIn('Bash(git push *)',cfg['permissions']['ask'])
