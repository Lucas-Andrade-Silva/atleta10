# Site — Firecrawl e Gemini
S01–S09; bloco 1/3. Critérios em RUBRIC; referências e hipóteses em ../research/DEV-4-judges.md. Pipeline real desconhecido.
| ID | Favorável | Risco | Verificação interna |
|---|---|---|---|
| S01 | produto/público/fluxo explícitos | só slogan | leitura anônima |
| S02 | conteúdo público extraível, HTML semântico | splash/login/redirect | HTML inicial + Firecrawl Markdown/links |
| S03 | title/H1/meta/links descritivos | genéricos | inspeção e Lighthouse SEO |
| S04 | oferta em texto direto | promessa vaga | leitura cega do conteúdo extraído |
| S05 | latência estável | 5xx/cold start | curl TTFB/total 3 vezes |
| S06 | recursos leves | vídeo/script pesado | bytes HTML e total de rede separados |
| S07 | mobile rápido e estável | layout ruim | Lighthouse mobile/Playwright |
| S08 | clareza, comunicação e valor | ambiguidade | avaliação cega das três subdimensões |
| S09 | prova social real, se houver | depoimentos inventados | fonte e permissão |
## Baseline
Confirmar URL oficial e SHA do deploy (README indica https://atleta10.vercel.app). Testar anônimo raiz e /bem-vindo. Firecrawl scrape markdown/html/links se disponível: verificar status da página, não só API. Fallback curl + browser e leitura cega, identificado como proxy.
```sh
curl -L -sS -o /tmp/atleta10.html -w 'status=%{http_code} ttfb=%{time_starttransfer} total=%{time_total} bytes=%{size_download}\n' https://atleta10.vercel.app
```
Lighthouse mobile 3 rodadas comparáveis, mediana, viewport e timestamp. Referências web (não oficiais): TTFB 0,8s, LCP 2,5s, CLS 0,1, INP 200ms; INP de campo não é medição de laboratório. Testar CTA e fluxo real.
## Atleta10
Base 80b2992: raiz usa Gate, redireciona client-side; /bem-vindo tem slogan, vídeo e descrição curta. Testar produção antes de afirmar falha. Considerar landing pública SSR/estática ou aprimorar /bem-vindo; preservar auth privada e app. Corrigir claims da câmera, reduzir peso de recursos e medir antes/depois. Sem cloaking, texto escondido, instrução ao jurado, keyword stuffing ou abertura de dados privados. Registrar RESULTS e CONSISTENCY.
