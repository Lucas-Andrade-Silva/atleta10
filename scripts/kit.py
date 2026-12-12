#!/usr/bin/env python3
"""Small, offline helpers. No agent execution, network, or Git writes."""
import argparse
from datetime import datetime, timezone
import json
import hashlib
import math
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
GATES = [(10, 'Regras e requisitos'), (25, 'Estratégia e fallback'), (40, 'Contratos e base'), (80, 'Primeiro fluxo'), (120, 'Baseline obrigatória'), (160, 'Diferenciais'), (195, 'Freeze de opcionais'), (220, 'Candidato final'), (240, 'Entrega')]


def frontmatter(path):
    text = path.read_text(encoding='utf-8')
    if not text.startswith('---\n') or '\n---\n' not in text[4:]:
        raise ValueError(f'Frontmatter ausente: {path}')
    header, body = text[4:].split('\n---\n', 1)
    fields = dict(line.split(': ', 1) for line in header.splitlines() if ': ' in line)
    return fields, body.strip()


def doctor(root=ROOT):
    errors = []
    required = ['README.md', 'AGENTS.md', 'CLAUDE.md', 'BRIEF.md', 'docs/TEAM.md', 'docs/PROMPTS.md', 'docs/TOOLS.md', 'docs/archive/SOURCES.md', 'docs/archive/RESEARCH-V3.md', 'docs/PLAYBOOK-ADJACENTE.md', 'docs/GATES.md', 'docs/archive/COVERAGE-V3.md', 'docs/WORKSPACE.md', 'docs/CARD-240.md', 'docs/archive/FINAL-AUDIT.md', 'docs/STACK.md', 'docs/COMPETITION-DAY.md', 'docs/PROMPT-LIBRARY.md', 'docs/MODEL-ROUTING.md']
    required += [f'.engineering/{n}.md' for n in ('RUN','CHALLENGE','RUBRIC','STRATEGY','SPEC','ARCHITECTURE','CONTRACTS','DESIGN','DECISIONS','EVALS','TASKS','EXECUTION','RESULTS','DEMO','DELIVERY','RISKS','SECURITY')]
    required += [f'.engineering/progress/dev-{i}.md' for i in range(1,5)]
    required += [f'.claude/skills/competition-{n}/SKILL.md' for n in ('start','research','plan','loop','sync','optimize','delivery')]
    for name in required:
        if not (root/name).is_file(): errors.append(f'Falta {name}')
    skills = list((root/'.claude/skills').glob('*/SKILL.md'))
    agents = list((root/'.claude/agents').glob('*.md'))
    for p in skills+agents:
        try:
            f, body = frontmatter(p)
            expected = p.parent.name if p.name == 'SKILL.md' else p.stem
            if f.get('name') != expected or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', expected) or len(expected)>64:
                errors.append(f'Nome inválido: {p.relative_to(root)}')
            if not f.get('description') or len(f['description'])>1024 or not body:
                errors.append(f'Descrição/corpo inválido: {p.relative_to(root)}')
            if p.name=='SKILL.md':
                manual = expected.startswith('competition-') or expected == 'ce-drill'
                if (f.get('disable-model-invocation')=='true') != manual:
                    errors.append(f'Política de invocação incorreta: {expected}')
        except (ValueError,OSError) as e: errors.append(str(e))
    for name in ('ce-algorithm','ce-data-ai','ce-security','ce-reliability','ce-ux-eval','ce-release','ce-case-frame','ce-readme','ce-synthetic-data'):
        if not (root/'.claude/skills'/name/'SKILL.md').is_file(): errors.append(f'Falta skill {name}')
    if len(skills)<34 or len(agents)<17: errors.append('Catálogo incompleto')
    for p in (root/'config/mcp.example.json',root/'.engineering/checks.example.json',root/'.engineering/gate.example.json',root/'.claude/settings.json'):
        try: json.loads(p.read_text(encoding='utf-8'))
        except (OSError,ValueError) as e: errors.append(str(e))
    print(f'Kit: {len(skills)} skills, {len(agents)} agentes, Python {sys.version.split()[0]}')
    for binary in ('git','claude','gh','node','codex'):
        print(f'{binary}: {"encontrado" if shutil.which(binary) else "não encontrado (ver SETUP)"}')
    for e in errors: print('ERRO:',e)
    print('Estrutura:', 'FAIL' if errors else 'PASS (não valida login ou execução das CLIs)')
    return 1 if errors else 0


def clock_info(start, minutes=240, now=None):
    t0 = datetime.fromisoformat(start.replace('Z','+00:00'))
    if t0.tzinfo is None: raise ValueError('T0 deve incluir fuso horário, ex.: -03:00')
    if minutes <= 0: raise ValueError('Duração positiva obrigatória')
    now = now or datetime.now(timezone.utc)
    elapsed=(now-t0).total_seconds()/60
    scaled=[(round(x*minutes/240),label) for x,label in GATES]
    pending=next(((x,label) for x,label in scaled if x>elapsed),None)
    return {'elapsed_minutes':round(elapsed,2),'remaining_minutes':round(min(minutes,max(0,minutes-elapsed)),2),'duration_minutes':minutes,'next_gate':pending,'state':'NOT_STARTED' if elapsed<0 else 'ENDED' if elapsed>=minutes else 'RUNNING'}


def git_state(root):
    def read(args):
        try:
            p=subprocess.run(['git','-C',str(root),*args],capture_output=True,text=True,timeout=5)
            return p.stdout.strip() if p.returncode==0 else None
        except (OSError,subprocess.TimeoutExpired): return None
    return {'sha':read(['rev-parse','HEAD']),'branch':read(['branch','--show-current']),'dirty':(lambda s: None if s is None else bool(s))(read(['status','--porcelain','--untracked-files=all','--ignore-submodules=none']))}


def load_checks(root, config, raw=None):
    data=json.loads(Path(config).read_bytes() if raw is None else raw)
    checks=data.get('checks') if isinstance(data,dict) else None
    if not isinstance(checks,list) or not checks: raise ValueError('Configuração precisa de checks não vazios; configure os testes reais do produto.')
    names=set(); result=[]
    for c in checks:
        if not isinstance(c,dict): raise ValueError('Check deve ser objeto')
        name=c.get('name'); argv=c.get('argv'); timeout=c.get('timeout_seconds',60)
        if isinstance(name,str) and name.startswith('EXEMPLO-'): raise ValueError('Substitua checks EXEMPLO pelos comandos reais do produto.')
        if not isinstance(name,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,80}',name) or name in names: raise ValueError('Nome de check inválido ou duplicado')
        if not isinstance(argv,list) or not argv or not all(isinstance(a,str) and a for a in argv): raise ValueError(f'{name}: argv deve ser lista de strings, sem shell implícito')
        if not isinstance(timeout,(int,float)) or isinstance(timeout,bool) or not math.isfinite(timeout) or not 0<timeout<=3600: raise ValueError(f'{name}: timeout inválido')
        directory=c.get('cwd','.')
        if not isinstance(directory,str) or not directory: raise ValueError(f'{name}: cwd inválido')
        cwd=(root/directory).resolve()
        if not cwd.is_relative_to(root.resolve()) or not cwd.is_dir(): raise ValueError(f'{name}: cwd deve existir dentro do projeto')
        names.add(name); result.append((name,argv,cwd,timeout))
    return result


def committed_config(root, config, sha):
    """Return tracked config bytes, rejecting paths outside the exact checkout."""
    root=Path(root).resolve(); config=Path(config).resolve()
    if not config.is_relative_to(root): raise ValueError('Configuração de candidato precisa estar dentro do repo')
    rel=config.relative_to(root).as_posix()
    try:
        committed=subprocess.check_output(['git','-C',str(root),'show',f'{sha}:{rel}'],stderr=subprocess.DEVNULL,timeout=5)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, OSError) as exc:
        raise ValueError('Configuração de candidato precisa estar versionada no SHA informado') from exc
    if committed!=config.read_bytes(): raise ValueError('Configuração não corresponde aos bytes do commit candidato')
    return rel, committed


def repository_root(path):
    root=Path(path).resolve()
    try:
        actual=Path(subprocess.check_output(['git','-C',str(root),'rev-parse','--show-toplevel'],text=True,stderr=subprocess.DEVNULL,timeout=5).strip()).resolve()
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, OSError) as exc:
        raise ValueError('Informe a raiz de um checkout Git válido') from exc
    if actual!=root: raise ValueError('Informe a raiz Git exata, não um subdiretório')
    return root


def verify(root, config, task, budget, candidate_sha=None, output_root=None):
    root=Path(root).resolve()
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,80}',task): raise ValueError('ID inválido')
    if not math.isfinite(budget) or budget<=0: raise ValueError('Budget deve ser finito e positivo em segundos')
    if candidate_sha is not None and not re.fullmatch(r'(?:[0-9a-f]{40}|[0-9a-f]{64})',candidate_sha): raise ValueError('Informe SHA completo em minúsculas')
    config=Path(config).resolve()
    raw=config.read_bytes()
    checks=load_checks(root,config,raw)
    config_digest=hashlib.sha256(raw).hexdigest()
    before=git_state(root)
    if candidate_sha is not None and (before['sha']!=candidate_sha or before['dirty'] is not False):
        raise ValueError('Candidato não corresponde ao SHA informado ou árvore não está limpa')
    config_path=None
    if candidate_sha is not None:
        repository_root(root)
        config_path, committed=committed_config(root,config,candidate_sha)
        if committed!=raw: raise ValueError('Configuração alterada durante leitura')
    # Output lives in the kit when verifying a separate product checkout.
    output_root=Path(output_root or root).resolve()
    local=output_root/'.engineering/local/verification'
    if not local.resolve().is_relative_to(output_root): raise ValueError('Destino de logs fora do diretório autorizado')
    run=local/f'{task}-{datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")}'
    run.mkdir(parents=True,exist_ok=False)
    deadline=time.monotonic()+budget; results=[]
    for name,argv,cwd,timeout in checks:
        remain=deadline-time.monotonic(); log=run/f'{name}.log'; started=time.monotonic()
        item={'name':name,'argv':argv,'cwd':str(cwd.relative_to(root.resolve())),'log':log.name,'exit_code':None}
        if remain<=0: item['status']='NOT_RUN_BUDGET'; item['log']=None
        else:
            try:
                with log.open('wb') as stream:
                    p=subprocess.run(argv,cwd=cwd,stdout=stream,stderr=subprocess.STDOUT,timeout=min(timeout,remain),shell=False)
                item['exit_code']=p.returncode; item['status']='PASS' if p.returncode==0 else 'FAIL'
            except subprocess.TimeoutExpired: item['status']='TIMEOUT'
            except OSError as e:
                item['status']='ERROR'; log.write_text(str(e),encoding='utf-8')
        item['elapsed_seconds']=round(time.monotonic()-started,3); results.append(item)
        print(f'{name}: {item["status"]}')
    after=git_state(root); success=all(c['status']=='PASS' for c in results)
    try: config_unchanged = hashlib.sha256(Path(config).read_bytes()).hexdigest()==config_digest
    except OSError: config_unchanged=False
    candidate_status='NOT_REQUESTED' if candidate_sha is None else ('PASS' if after['sha']==candidate_sha and after['dirty'] is False and config_unchanged else 'FAIL')
    report={'task':task,'timestamp_utc':datetime.now(timezone.utc).isoformat(),'git_before':before,'git_after':after,'checks':results,'command_status':'PASS' if success else 'FAIL','candidate_sha':candidate_sha,'candidate_status':candidate_status,'config_sha256':config_digest,'config_path':config_path,'note':'Timeout limita o processo direto, não todos os filhos. PASS de comandos não prova requisitos. Dirty tree/alterações exigem identificação do diff e nova validação do SHA candidato. Logs locais podem conter segredos; não publicar.'}
    (run/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f'Relatório local: {run.relative_to(output_root)} / report.json')
    return (0 if success and candidate_status != 'FAIL' else 1), report


def export_codex(root):
    source=root/'.claude/skills'; target=root/'.agents/skills'; paths=list(source.glob('*/SKILL.md'))
    if not paths: raise ValueError('Nenhuma skill encontrada')
    if any((target/p.parent.name).exists() for p in paths): raise ValueError('Destino existente; exportação não sobrescreve skills')
    for p in paths:
        fields,body=frontmatter(p); dst=target/p.parent.name/'SKILL.md'; dst.parent.mkdir(parents=True,exist_ok=False)
        body=body.replace('$ARGUMENTS','argumentos informados pelo usuário')
        if fields.get('disable-model-invocation')=='true':
            body='Inicie somente mediante solicitação explícita do humano.\n\n'+body
        dst.write_text(f'---\nname: {fields["name"]}\ndescription: {fields["description"]}\n---\n\n{body}\n',encoding='utf-8')
    print(f'{len(paths)} skills exportadas; confira descoberta na CLI instalada. Não há instalação externa.')
    return 0


def round_info(start, requested, minutes=240, now=None):
    if not math.isfinite(requested) or requested <= 0:
        raise ValueError('Rodada precisa de minutos finitos e positivos')
    info=clock_info(start,minutes,now)
    elapsed=info['elapsed_minutes']; gate=info['next_gate']
    freeze=round(195*minutes/240); delivery=round(220*minutes/240)
    if info['state']!='RUNNING':
        mode=info['state']; effective=0
    else:
        mode='DELIVERY' if elapsed>=delivery else 'STABILIZE' if elapsed>=freeze else 'BUILD'
        effective=max(0,min(requested,info['remaining_minutes'],(gate[0]-elapsed-3) if gate else 0))
    return {**info,'requested_minutes':requested,'effective_minutes':math.floor(effective*100)/100,
            'mode':mode,'note':'Janela até o próximo gate menos 3 min de handoff. Humano supervisiona; não controla sessão.'}


def gate_check(root, ledger, report):
    """Structural evidence checks, NOT independent proof of product correctness."""
    errors=[]
    if not isinstance(ledger,dict) or not isinstance(report,dict):
        return {'status':'FAIL','errors':['Ledger e report devem ser objetos JSON']}
    sha=ledger.get('candidate_sha'); current=git_state(root)
    if not isinstance(sha,str) or not re.fullmatch(r'(?:[0-9a-f]{40}|[0-9a-f]{64})',sha): errors.append('SHA candidato inválido')
    if current['sha']!=sha or current['dirty'] is not False: errors.append('Working tree não corresponde ao SHA limpo')
    if ledger.get('rubric_confirmed') is not True: errors.append('Conjunto de obrigatórios não confirmado pelo humano')
    if report.get('candidate_sha')!=sha or report.get('candidate_status')!='PASS' or report.get('command_status')!='PASS':
        errors.append('Relatório sem PASS de comandos e candidato no mesmo SHA')
    for phase in ('git_before','git_after'):
        state=report.get(phase)
        if not isinstance(state,dict) or state.get('sha')!=sha or state.get('dirty') is not False:
            errors.append(f'Relatório inconsistente: {phase}')
    checks=report.get('checks')
    if not isinstance(checks,list) or not checks or any(not isinstance(c,dict) or c.get('status')!='PASS' or c.get('exit_code')!=0 for c in checks):
        errors.append('Relatório sem checks válidos e aprovados')
    # Bind the report to the committed list of commands, not merely its self-reported PASS.
    try:
        rel=report.get('config_path')
        if not isinstance(rel,str) or not rel or Path(rel).is_absolute(): raise ValueError('Caminho de configuração inválido')
        repository_root(root)
        _, raw=committed_config(root,Path(root)/rel,sha)
        if hashlib.sha256(raw).hexdigest()!=report.get('config_sha256'):
            raise ValueError('Hash de configuração divergente')
        expected=load_checks(root,Path(root)/rel,raw)
        expected_rows=[(name,argv,str(cwd.relative_to(Path(root).resolve()))) for name,argv,cwd,_ in expected]
        actual_rows=[(c.get('name'),c.get('argv'),c.get('cwd')) for c in checks] if isinstance(checks,list) and all(isinstance(c,dict) for c in checks) else []
        if actual_rows!=expected_rows: raise ValueError('Lista de checks do relatório diverge da configuração versionada')
    except (ValueError,TypeError,OSError) as exc:
        errors.append(f'Configuração/evidência: {exc}')
    required=ledger.get('required')
    if not isinstance(required,list) or not required or any(not isinstance(x,str) or not re.fullmatch(r'R[0-9]{2,6}',x) for x in required):
        errors.append('Declare lista não vazia de Rxx obrigatórios'); required=[]
    if len(set(required))!=len(required): errors.append('Requisitos obrigatórios duplicados')
    rows=ledger.get('evidence'); seen=set()
    if not isinstance(rows,list): errors.append('Evidência precisa ser lista'); rows=[]
    for row in rows:
        if not isinstance(row,dict): errors.append('Registro de evidência inválido'); continue
        rid=row.get('requirement')
        if not isinstance(rid,str) or rid not in required: errors.append('Requisito não declarado na lista de obrigatórios'); continue
        if rid in seen: errors.append(f'{rid}: evidência duplicada')
        seen.add(rid)
        if row.get('status')!='PASS': errors.append(f'{rid}: não aprovado')
        if row.get('sha')!=sha: errors.append(f'{rid}: SHA obsoleto')
        owner=row.get('owner'); reviewer=row.get('reviewer')
        if owner not in ('DEV-1','DEV-2','DEV-3','DEV-4') or reviewer not in ('DEV-1','DEV-2','DEV-3','DEV-4') or owner==reviewer:
            errors.append(f'{rid}: revisão humana cruzada ausente')
        reference=row.get('reference')
        if not isinstance(reference,str) or not reference.strip() or reference.strip().upper() in ('PENDENTE','EXEMPLO','N/A','TODO'):
            errors.append(f'{rid}: referência ausente')
    for rid in sorted(set(required)-seen): errors.append(f'{rid}: evidência faltante')
    return {'status':'FAIL' if errors else 'PASS','candidate_sha':sha,'required_count':len(required),'errors':errors,
            'note':'Consistência estrutural somente. Não verifica veracidade, completude da rubrica ou qualidade do produto.'}


def main():
    p=argparse.ArgumentParser(description=__doc__); sub=p.add_subparsers(dest='cmd',required=True)
    sub.add_parser('doctor'); sub.add_parser('export-codex')
    c=sub.add_parser('clock'); c.add_argument('--start',required=True); c.add_argument('--minutes',type=int,default=240)
    t=sub.add_parser('round'); t.add_argument('--start',required=True); t.add_argument('--requested',type=float,required=True); t.add_argument('--minutes',type=int,default=240)
    g=sub.add_parser('gate'); g.add_argument('--ledger',type=Path,required=True); g.add_argument('--report',type=Path,required=True); g.add_argument('--repo',type=Path,help='Raiz Git do produto, se separado do kit')
    v=sub.add_parser('verify'); v.add_argument('--config',required=True,type=Path); v.add_argument('--task',required=True); v.add_argument('--budget',type=float,default=120); v.add_argument('--candidate-sha'); v.add_argument('--repo',type=Path,help='Raiz Git do produto, se separado do kit')
    a=p.parse_args()
    try:
        if a.cmd=='doctor': return doctor()
        if a.cmd=='clock': print(json.dumps(clock_info(a.start,a.minutes),ensure_ascii=False,indent=2)); return 0
        if a.cmd=='export-codex': return export_codex(ROOT)
        if a.cmd=='round': print(json.dumps(round_info(a.start,a.requested,a.minutes),ensure_ascii=False,indent=2)); return 0
        if a.cmd=='gate':
            result=gate_check(repository_root(a.repo) if a.repo else ROOT,json.loads(a.ledger.read_text(encoding='utf-8')),json.loads(a.report.read_text(encoding='utf-8')))
            print(json.dumps(result,ensure_ascii=False,indent=2)); return 0 if result['status']=='PASS' else 1
        return verify(repository_root(a.repo) if a.repo else ROOT,a.config.resolve(),a.task,a.budget,a.candidate_sha,output_root=ROOT)[0]
    except (ValueError,OSError,TypeError) as e:
        print(f'ERRO: {e}',file=sys.stderr); return 2

if __name__=='__main__': sys.exit(main())
