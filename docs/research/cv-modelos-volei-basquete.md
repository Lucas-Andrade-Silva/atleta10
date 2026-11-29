# Visão computacional para vôlei e basquete pelo celular: pesquisa de modelos

> Atleta10 (antigo MOVA Brasil), Hack Brasil 2026, trilha Saúde & bem-estar. Pesquisa feita em 28/11/2026.
> Escopo: medir movimentos de atletas amadores em vídeo de celular (Android de entrada), com modelos especializados por esporte e por exercício e um roteador entre eles.

## Como ler este documento

- **Cada número vem com fonte.** As fontes estão na seção 9, numeradas como [n].
- **[NV] = não verificado.** O número ou a licença apareceu só em fonte secundária (resumo, espelho, card de terceiros) ou não foi confirmado no arquivo LICENSE ou na tabela do artigo original. Confira antes de citar no pitch.
- **Métricas de laboratório não se comparam entre si.** AP de pose na COCO, F1 de bola a 4 px e ICC de salto medem coisas diferentes, em hardware diferente (V100, T4, Snapdragon 865). Use os números para ordenar opções, não como promessa de desempenho no aparelho do usuário.
- **Lacuna geral:** não achei benchmark público de nenhum modelo de pose rodando *no navegador* em Android de entrada. Isso precisa ser medido por nós (seção 7, risco R1).

---

## 1. Resumo executivo

1. **Pose: mantenha o MediaPipe Pose Landmarker no aparelho e adicione o RTMPose/RTMW no servidor.** O MediaPipe já roda na web, tem licença Apache 2.0 e é o único candidato leve com pontos de calcanhar e ponta do pé nos 33 landmarks [1][2]. O RF-DETR Keypoint (COCO-17) não tem pés [6], o que confirma a limitação vista na branch `teste/rfdetr-pose`. Para revisão de alta precisão no servidor, use o RTMPose (75,8 AP na COCO; 35+ FPS no Snapdragon 865 [3]) ou o RTMW (corpo inteiro com pés, 70,2 mAP na COCO-WholeBody [4]).
2. **Bola: detector temporal especializado por esporte + restrições de cena, e não um detector genérico de "sports ball".** A confusão da bola com outros objetos tem causa conhecida: um detector quadro a quadro (YOLO/COCO "sports ball") ou um modelo treinado em outro esporte (TrackNetV3 com pesos de badminton) não tem contexto de movimento nem do domínio. No benchmark do WASB, um modelo temporal treinado em vôlei chega a 88,0 F1 no vôlei e 82,6 no basquete [10][11]. No vôlei, o VballNet (derivado do TrackNetV4 [8]) já é o melhor candidato. No basquete, falta um modelo temporal com pesos públicos para câmera de celular, então a recomendação é detectar o **aro** (alvo grande e fixo) e restringir a busca da bola à região do aro e das mãos.
3. **Salto vertical: tempo de voo como métrica principal, deslocamento do quadril como verificação.** O tempo de voo medido por vídeo tem concordância quase perfeita com a plataforma de força (ICC 0,997 no My Jump [16]; ICC 0,985 com MMPose [18]), desde que o vídeo tenha alta taxa de quadros (240 fps dá erro de 0,7% na altura [20]). A altura pelo centro de massa superestimou o salto em 0,068 m no mesmo estudo [18]. Pousar com o joelho flexionado infla o tempo de voo, e o quadril é a defesa contra isso [21].

---

## 2. Pose corporal para esporte

### 2.1 Comparação

| Modelo | Keypoints (pés?) | Métrica publicada | Velocidade publicada | Hardware da medição | Licença | Roda na web? |
|---|---|---|---|---|---|---|
| **MediaPipe Pose Landmarker** (BlazePose GHUM lite/full/heavy) | 33, **inclui calcanhar e ponta do pé** [1][2] | HIIT mAP 45,0 / 62,6 / 68,1 (lite/full/heavy), documentação legada [2] | ~20 / 25 / 53 ms (lite/full/heavy) [2] | Pixel 3, TFLite GPU, solução legada [2] | Apache 2.0 | Sim (WASM/GPU), é o que a `main` usa |
| **MoveNet** Lightning / Thunder | 17 COCO, **sem pés** | — | ~25 ms / ~45 ms FP16 [NV] [22] | Pixel 5 GPU, app Android [22] | Apache 2.0 | Sim (TF.js) |
| **RTMPose** s / m (top-down) | 17 COCO; variantes Halpe-26 com pés no MMPose [NV] | 72,2 / 75,8 AP COCO val [3] | 70+ / 35+ FPS [3] | Snapdragon 865, ncnn, 4 threads [3] | Apache 2.0 [NV] (via card do Qualcomm AI Hub [23]) | Via ONNX Runtime Web (não medido) |
| **RTMW** m / l / x | 133 COCO-WholeBody, **com pés** | RTMW-l 70,2 mAP COCO-WholeBody [4] | — | — | Apache 2.0 (MMPose) [NV] | Demo RTMW3D no navegador, modelo de ~369 MB [24] |
| **RTMO** (one-stage) | 17 COCO | RTMO-l 74,8 AP COCO val [5] | 141 FPS [5] | V100, TensorRT FP16 [NV] [5] | Apache 2.0 (MMPose) [NV] | Pesado para Android de entrada |
| **ViTPose / ViTPose++** | 17 COCO (++ tem variantes de corpo inteiro) | 80,9 AP COCO test-dev (ViTAE-G, 1B parâmetros) [7] | — | GPU | Apache 2.0 [NV] [7] | Não (servidor) |
| **YOLO11n-pose** (Ultralytics) | 17 COCO, sem pés | 50,0 mAP50-95 pose [NV] [25] | 52,4 ms CPU ONNX; 1,7 ms T4 TensorRT [NV] [25] | EC2 P4d / T4 [25] | **AGPL-3.0** ou licença Enterprise paga [26] | Possível, mas veja a licença |
| **RF-DETR Keypoint** (preview, jun/2026) | 17 COCO, **sem pés** | 71,8 AP COCO [6] | 9,8 ms a 576×576 [6] | T4, TensorRT FP16 [6] | Apache 2.0 [6] | Não testado; contagem de parâmetros diverge entre docs e README (126,4M × 40,7M) [6] |
| **Sapiens** (Meta) 0,3B–2B | 308 (corpo, mãos, pés, rosto) [9] | — | — | GPU | **CC BY-NC 4.0** (não comercial) [9] | Não |

### 2.2 Leitura para o Atleta10

- **Pés importam.** O tempo de voo depende de detectar o instante em que o pé sai e volta ao chão. Sem calcanhar e ponta do pé (COCO-17), o sinal mais próximo é o tornozelo, que é mais ruidoso. O RF-DETR, o MoveNet e o YOLO-pose são COCO-17. O MediaPipe, o RTMW, as variantes Halpe-26 do RTMPose e o Sapiens têm pés.
- **Android de entrada.** O único dado de celular "fraco" é o do MediaPipe legado num Pixel 3, de 2018 (lite ~20 ms) [2]. O RTMPose-s faz 70+ FPS num Snapdragon 865 [3], que é topo de linha de 2020, não de entrada. Os números do Qualcomm AI Hub (ex.: RTMPose 1,9 ms na NPU de um Galaxy S23 [23]) **não** valem para um navegador num aparelho de entrada.
- **Runtime web.** O LiteRT.js (Google) roda BlazePose em WebGPU com fallback para WASM; o Google afirma até 3× mais rápido que outros runtimes web, mas mediu num MacBook M4 [27]. O ONNX Runtime Web também tem WebGPU, mas não achei benchmark em celular.
- **Licenças que travam:** Sapiens (não comercial) e Ultralytics (AGPL: servir o app pela rede obriga a abrir todo o código, ou pagar a Enterprise [26]). Para um produto, prefira Apache 2.0: MediaPipe, RTMPose/RTMW, RF-DETR, ViTPose [NV].

---

## 3. Detecção e rastreamento de bola em alta velocidade

### 3.1 Comparação

| Modelo | Esporte de origem | Ideia central | Métrica publicada | Velocidade | Licença | Dataset |
|---|---|---|---|---|---|---|
| **TrackNet (v1)** [28] | Tênis, badminton | Heatmap a partir de vários quadros seguidos | — | — | — | Tênis (artigo original) |
| **TrackNetV2** | Badminton | Heatmap multi-quadro | Vôlei: 83,6 F1 / 73,8 acc; tabela do WASB [10][11] | — | — | Shuttlecock Trajectory Dataset |
| **TrackNetV3** [12] | Badminton | Heatmap + fundo mediano + **retificação de trajetória por inpainting** (InpaintNet) | 97,51% acc no dataset de peteca (V2: 94,98%; YOLOv7: 57,82%) [12] | — | MIT [NV] (espelho Gitee + card HF [12]) | Shuttlecock Trajectory Dataset |
| **TrackNetV4** [8] | Tênis, badminton | Mapas de atenção de movimento (diferença entre quadros) fundidos às features; plug-in para V2/V3 | Ganhos sobre V2 e V3 nos dois datasets (números não conferidos) [8] | Leve, "plug-and-play" [8] | — [NV] | Tênis, peteca |
| **TrackNetV5** (preprint) [13] | Badminton | Separa a direção do movimento + refinamento com transformer | 0,9859 F1 / 0,9733 acc no dataset do TrackNetV2, +3,7% FLOPs sobre o V4 [13] | — | — | Dataset do TrackNetV2; não revisado por pares |
| **WASB** (BMVC 2023) [10] | 5 esportes | Features de alta resolução + treino sensível à posição + inferência com consistência temporal | **Vôlei 88,0 F1 / 80,0 acc; basquete 82,6 F1 / 73,4 acc / 77,1 AP**, limiar de 4 px [10][11] | — | Não confirmada; ver LICENSE do repositório [10] | Tênis, badminton, futebol, vôlei, basquete |
| **MonoTrack** (CVPRW 2022) [14] | Badminton | Pipeline completo 2D→3D com geometria da quadra, pose e física | Vôlei 85,1 F1 na tabela do WASB [11] | — | — | Dados reais + 10 mil trajetórias sintéticas [14] |
| **VballNet** (asigatchov) [15] | **Vôlei** | Derivado do TrackNetV4, exporta para ONNX | Checkpoints com F1 de até ~0,87 [NV] [15] | 200 FPS em CPU i5-10400F (versão otimizada) [NV] [15] | Não confirmada | Não documentado |
| **TOTNet** [29] | Tênis de mesa | Convolução 3D + perda ponderada pela visibilidade + aumento de oclusão | TTA: RMSE 37,30→7,19; acc 0,63→0,80 [29] | — | Código e dados no GitHub [29] | TTA |
| **BlurBall** [30] | Tênis de mesa | Rótulo no **centro do rastro de borrão** + estima direção e comprimento do borrão | F1 96,52% [NV] [30] | — | — | Novo dataset de tênis de mesa [30] |
| **YOLO "sports ball"** (COCO) | Genérico | Detector quadro a quadro | YOLOv7 57,82% acc em peteca [12] | Rápido | AGPL (Ultralytics) [26] | COCO |

Para **detecção de aro e cesta no basquete**, não há modelo acadêmico de referência com pesos públicos. Há:
- um estudo da KTU comparando YOLOv5/v7/v9 para tabela, aro, rede e área de arremesso, com o objetivo de contar lances livres convertidos; o YOLOv9-C foi o melhor [31];
- datasets no Roboflow Universe com classes `rim`, `made-basket`, `ball` e `hoop` (ex.: *people-basketball-rim-detect*, *basketball-80k5d* com 14.028 imagens) [32]. As licenças variam por projeto e precisam ser conferidas uma a uma [NV];
- o repositório *basketball-shot-detection*, com Faster R-CNN e classes Basketball/Rim em formato COCO [33].

### 3.2 Por que a bola foi confundida com outros objetos

O README da branch `teste/tracknet-bola` documenta o sintoma: com pesos de badminton, a maioria das detecções do TrackNet caía em "reflexos do piso, teto e arquibancada", o InpaintNet inventava trajetórias de até 77 quadros, e a faixa de cor "branco" casava com areia e lâmpadas. Mesmo com o VballNet, o erro restante são "reflexos de lâmpada no piso azul". A literatura explica as causas:

1. **Fora do domínio de treino.** O TrackNetV3 foi treinado em peteca, filmada de cima por câmera de transmissão [12]. Uma bola de vôlei amarela, filmada de perto e na vertical num ginásio, é outra distribuição. O WASB mostra que a ordem entre os métodos muda conforme o esporte [10].
2. **Objeto pequeno e borrado.** Em alta velocidade a bola vira um rastro. O BlurBall mostra que rotular a ponta do rastro, e não o centro, piora o detector [30]. Um modelo quadro a quadro vê um borrão claro, parecido com uma lâmpada ou um reflexo.
3. **Falta de contexto temporal no detector genérico.** O YOLOv7 fica em 57,82% contra 97,51% do TrackNetV3 no mesmo dataset de peteca [12]. A diferença é o histórico de quadros e a modelagem do movimento.
4. **Cena com distratores parecidos.** Lâmpadas, reflexos no piso envernizado, outras bolas no ginásio e roupas da mesma cor. O WASB prevê **no máximo uma bola por quadro** [10], então qualquer distrator compete diretamente com a bola verdadeira.
5. **Celular na mão e corte de cena.** O fundo mediano e o InpaintNet supõem câmera fixa; panorâmica e cortes de cena quebram as duas suposições (também registrado no README da branch).

### 3.3 Mitigações, em ordem de custo × benefício

| Mitigação | O que faz | Evidência |
|---|---|---|
| **Modelo do esporte certo** | VballNet no vôlei; WASB (pesos de basquete) no basquete | WASB: 88,0 F1 no vôlei e 82,6 no basquete [10][11]; a branch subiu de ~4/16 para ~14/16 acertos na praia trocando TrackNetV3 por VballNet |
| **Contexto temporal + física** | Atenção de movimento (V4/V5), retificação da trajetória (V3), gate de velocidade máxima, parábola entre contatos | [8][12][13]; o Volley3D ancora a física da bola nas mãos 3D do jogador [NV] [34] |
| **Máscara de cena / quadra** | Ignorar teto, arquibancada e piso abaixo do jogador; captura com enquadramento guiado | Prática de engenharia; o MonoTrack usa geometria da quadra [14] |
| **Fusão com a pose** | Contato bola–punho/mão define o início e o fim de cada trajetória; busca restrita perto das mãos no drible e no arremesso | MonoTrack combina pose e rastreamento da bola [14]; Volley3D [NV] [34] |
| **Fine-tuning com vídeo de celular** | Rotular de 1 a 2 mil quadros de ginásio e quadra amadora; incluir negativos (lâmpadas, reflexos) | Recomendado pelo próprio README da branch; nenhum dataset público é de câmera de celular amadora |
| **Rotular pelo centro do borrão** | Ao rotular os dados novos, marcar o centro do rastro | BlurBall [30] |
| **Aumento de oclusão** | Treinar com bola parcialmente escondida por mãos e corpo | TOTNet [29] |

---

## 4. Reconhecimento de ações e fundamentos

### 4.1 Datasets

| Dataset | Esporte | Conteúdo | Licença | Observação |
|---|---|---|---|---|
| **Volleyball Dataset** (Ibrahim et al., CVPR 2016) [35] | Vôlei | 4.830 quadros de 55 vídeos do YouTube; 9 ações individuais (setting, digging, spiking, blocking, jumping…) e 8 atividades de grupo [35] | **Código BSD-2**; nenhuma licença explícita para os dados [35] | Vídeo de transmissão; há rótulos errados relatados [36] |
| **SportsMOT** (ICCV 2023) [37] | Basquete, futebol, vôlei | 240 clipes, rastreamento de múltiplos jogadores [37] | **CC BY-NC 4.0**; redistribuição só com permissão escrita [37] | Bom para rastrear pessoas, não para ações |
| **DeepSportradar-v1** [38] | Basquete | Localização 3D da bola, calibração, segmentação de instâncias [38] | Não confirmada [NV]; distribuído pelo Kaggle | Câmera fixa de ginásio profissional |
| **MultiSports** [39] | Vôlei, basquete e outros | Ações com localização espaço-temporal e definições de início e fim (ex.: saque, bloqueio) [39] | Não conferida [NV] | Útil como **guia de rotulagem** |
| **SpaceJam** [40] | Basquete | 10 ações (drible, bandeja, toco, enterrada…) + pose estimada [40] | Não conferida [NV] | Bom para modelos de esqueleto |
| **NPU RGB+D** [40] | Basquete | 2.169 vídeos, 12 ações, 10 jogadores profissionais, RGB + profundidade + esqueleto, 5 ângulos [40] | Não conferida [NV] | Ângulos variados ajudam na câmera de celular |
| **MultiSubjects** [41] | Basquete amador | Vídeo + esqueleto; drible, bandeja, arremesso [41] | Não conferida [NV] | O mais próximo do público do Atleta10 |
| Roboflow *volleyball actions* [42] | Vôlei | Imagens com attack, block, defense, serve, set, ball [42] | Varia por projeto [NV] | Rótulo por imagem, sem temporalidade |

Não encontrei dataset público de vôlei com esqueleto rotulado para os cinco fundamentos (toque, manchete, ataque, saque, bloqueio) filmados de perto. Um levantamento de 2022 confirma que os datasets de vôlei são poucos e pequenos [43].

### 4.2 Modelos

- **Esqueleto primeiro.** Classificar sequências de keypoints (ST-GCN, ST-GCN++, PoseC3D) é leve e não depende da aparência. PoseC3D é estado da arte em 5 de 6 benchmarks de esqueleto [44], mas usa CNN 3D e é bem mais lento que as GCNs [45]. O PYSKL tem licença Apache 2 [45].
- **Para o Atleta10, regras sobre pose + bola cobrem o MVP.** Cada exercício é guiado: o app sabe qual fundamento o usuário deve fazer. Então o problema vira *contar e pontuar*, não *classificar entre N classes*. Exemplos: drible = bola oscilando entre a mão e o chão; manchete = contato da bola abaixo da linha do quadril com os braços estendidos; toque = contato acima da cabeça com as duas mãos. Um classificador (ST-GCN++) entra depois, treinado com dados próprios.

---

## 5. Salto vertical por vídeo

### 5.1 Estudos de validação

| Estudo | Método | Referência | Resultado |
|---|---|---|---|
| My Jump, iPhone (Balsalobre-Fernández et al., 2015) [16] | Tempo de voo, vídeo marcado à mão | Plataforma de força (tempo de voo) | **ICC 0,997**; viés 1,1 ± 0,5 cm; 20 homens ativos [16] |
| My Jump 2 na areia, vôlei de praia feminino de elite (2024) [17] | Tempo de voo | Referência no estudo | ICC 0,85 para altura e tempo de voo; 0,64 para potência [17] |
| MMPose (RTMPose), sem marcadores × plataforma de força (2024) [18] | Tempo de voo **e** deslocamento do centro de massa | Plataforma de força | Tempo de voo: **ICC 0,985**. Pelo centro de massa: superestimou **0,068 m** [18] |
| MMPose × captura 3D com marcadores (Sensors 2024) [19] | Centro de massa | Sistema com marcadores | ICC > 0,91, com leve superestimação [19] |
| OpenPose, um smartphone (arXiv 2302.10749) [46] | 5º metatarso, não o centro de massa | Plataforma de força + captura óptica | Escolheram o pé porque o voo do centro de massa varia com a estratégia de salto [46] |
| Taxa de quadros × My Jump (2023) [20] | Tempo de voo reamostrado | 1.000 Hz | A **240 Hz**: erro técnico de 1,8 ms no voo e **0,7% na altura**; acima de 240 Hz quase não melhora [20] |
| JumpEye, 240 fps [21] | Tempo de voo | Plataforma de força | Subestimou o voo em 2,2 ms e a altura em 0,3 cm [21] |
| Vídeo 240 fps, quadril modificado [21] | Deslocamento do quadril | Plataforma de força | Melhor validade que o tempo de voo, porque **não é afetado pela flexão no pouso** [21] |

**Não achei MAE** publicado nesses estudos; eles reportam ICC, viés e limites de concordância. Uma meta-análise de 2024 lembra que a validação do My Jump compara tempo de voo com tempo de voo, então os dois métodos compartilham o mesmo erro sistemático [16].

### 5.2 Tempo de voo × trajetória do quadril

- **Tempo de voo:** h = g·t²/8. É robusto à escala da imagem (não precisa saber quantos pixels há num metro) e depende só de detectar a decolagem e o pouso. Erros: pousar com joelho ou tornozelo flexionado alonga o voo; uma simulação estimou superestimação de até **18%** em saltos de 30 cm [21]. A 30 fps, cada quadro vale ~33 ms, longe dos ~1,8 ms obtidos a 240 Hz [20]. É o maior risco em Android de entrada, que raramente grava em 240 fps.
- **Trajetória do quadril:** mede o deslocamento vertical diretamente, mas precisa de escala (altura do usuário ou objeto de referência), sofre com a perspectiva e com o fato de o quadril não ser o centro de massa. Superestimou 0,068 m no estudo com MMPose [18].
- **Recomendação:** tempo de voo como número exibido, com detecção de contato pelos pontos do pé e interpolação abaixo de um quadro. Usar o quadril como **verificação**: se os dois divergirem mais que um limiar, sinalizar "pouso com joelho flexionado" ou "medição incerta". É o que a `main` já faz, e a literatura apoia.

---

## 6. Arquitetura do roteador de modelos

### 6.1 Princípio

O usuário **escolhe o exercício** antes de gravar. O roteador não precisa adivinhar o esporte: ele lê `(esporte, exercício, capacidade do aparelho)` e monta o pipeline. Isso elimina um classificador de cena e o erro que ele traria.

### 6.2 Proposta

```
               ┌─────────────────────────────────────────────┐
  entrada ───▶ │ Roteador (tabela declarativa, no cliente)   │
 (esporte,     │  1. perfil do aparelho (benchmark de 3 s)   │
  exercício,   │  2. escolhe pipeline + tier                 │
  aparelho)    │  3. aplica guia de enquadramento/máscara    │
               └──────────────┬──────────────────────────────┘
                              │
          ┌───────────────────┼─────────────────────────┐
          ▼                   ▼                         ▼
   Tier A: aparelho     Tier B: aparelho + servidor   Tier C: servidor
   (tempo real)         (pós-gravação, upload curto)  (revisão de precisão)
   MediaPipe lite/full  MediaPipe + bola no servidor  RTMPose/RTMW + WASB/
   + regras             (VballNet / WASB / aro)       VballNet fine-tunado
```

Tabela do roteador (exemplo de configuração; os modelos marcados com * ainda precisam de validação):

| Exercício | Pose (aparelho) | Bola | Outros | Onde roda a bola |
|---|---|---|---|---|
| Salto vertical | MediaPipe full (pés) | — | Detecção de contato do pé, quadril como verificação | — |
| Agilidade (deslocamento lateral, cones) | MediaPipe lite | — | Marcadores virtuais na tela | — |
| Drible (basquete) | MediaPipe lite | Busca restrita perto da mão e do chão; cor + temporal; WASB-basquete* no servidor | Contagem por oscilação vertical | Aparelho (heurística) → servidor (WASB*) |
| Arremesso / lance livre | MediaPipe full | WASB-basquete* | **Detector de aro*** (YOLO treinado em datasets do Roboflow, licença conferida) + regra "passou pelo aro" | Servidor |
| Toque / manchete (vôlei) | MediaPipe full | **VballNet** (ONNX) | Contato bola–punho/mão, altura do contato | Servidor (ou aparelho, se ONNX Web couber no orçamento) |
| Saque (vôlei) | MediaPipe full | VballNet + gate de velocidade | Fase de lançamento, contato acima da cabeça | Servidor |

### 6.3 Aparelho × servidor

- **No aparelho:** pose (MediaPipe, Apache 2.0, roda na web), regras de contagem, feedback imediato. Nenhum vídeo sai do celular, o que importa para a LGPD.
- **No servidor:** modelos de bola (VballNet, WASB) e pose de alta precisão (RTMPose/RTMW), sempre **pós-gravação** e com clipes curtos (5 a 15 s). A latência aceitável é de segundos, não de quadros.
- **Custo:** depende da GPU e do provedor; não há número verificado aqui. Para estimar, meça o tempo de inferência por clipe na branch `teste/tracknet-bola` e multiplique pelo preço por hora da instância. O VballNet otimizado alega 200 FPS em CPU [NV] [15]; se isso se confirmar, dá para rodar em CPU e evitar GPU.
- **Degradação graciosa:** se o aparelho não sustentar o MediaPipe full a ≥15 FPS no benchmark inicial, cair para lite; se a rede falhar, entregar só as métricas de pose e marcar as de bola como "pendente".

---

## 7. Riscos

| # | Risco | Impacto | Mitigação |
|---|---|---|---|
| R1 | **Sem benchmark de pose no navegador em Android de entrada**; todos os números são de hardware melhor | Métrica errada ou travamento na demo | Medir em 2–3 aparelhos reais antes de 30/11; benchmark de 3 s no início da sessão |
| R2 | **Celular de entrada grava a 30 fps**; o tempo de voo perde precisão (~33 ms por quadro × ~1,8 ms a 240 Hz [20]) | Erro de altura de alguns cm | Interpolação abaixo de um quadro, aviso de incerteza, pedir 60 fps quando houver |
| R3 | **Bola confundida com distratores** (lâmpadas, reflexos, outras bolas) | Contagens e trajetórias falsas | Modelo do esporte + gate temporal + máscara + fusão com a pose (seção 3.3) |
| R4 | **Licença** do Ultralytics (AGPL), do Sapiens (não comercial) e do SportsMOT (não comercial) | Bloqueio jurídico no produto | Preferir Apache/MIT; treinar o detector de aro com RF-DETR (Apache 2.0 [6]) em vez de YOLO Ultralytics |
| R5 | **Licenças não confirmadas** (WASB, VballNet, DeepSportradar, Roboflow Universe) | Uso indevido | Abrir o LICENSE de cada repositório antes de integrar |
| R6 | **Dados sintéticos na demo pública** (exigência do regulamento) | Desclassificação se aparecer vídeo real de terceiros | Usar avatares/vídeos sintéticos ou do próprio time com consentimento; nunca clipes do Volleyball Dataset nem do YouTube na demo |
| R7 | **Datasets acadêmicos são de transmissão de TV**, não de celular amador | Queda de desempenho fora do domínio | Fine-tuning com vídeo próprio |
| R8 | **Preprints não revisados** (TrackNetV5, Volley3D, RF-DETR Keypoint em preview) | Números podem mudar | Tratar como direção, não como base de afirmação no pitch |
| R9 | **Diferença de keypoints** entre aparelho (MediaPipe 33) e servidor (COCO-17/WholeBody 133) | Regras quebram ao trocar de modelo | Camada de mapeamento para um esqueleto canônico do Atleta10 |

---

## 8. Recomendação de stack por exercício

| Exercício | Pose | Bola / objeto | Métrica principal | Maturidade |
|---|---|---|---|---|
| **Salto vertical** | MediaPipe Pose full (aparelho) | — | Tempo de voo com contato do pé; quadril como verificação | Alta: literatura sólida [16][18][20][21] |
| **Agilidade** | MediaPipe Pose lite (aparelho) | — | Tempo entre marcos, deslocamento lateral do quadril | Alta (só pose) |
| **Drible** | MediaPipe Pose lite | Heurística temporal perto da mão; WASB-basquete no servidor como revisão | Dribles/s, mão alternada, altura do quique | Média: sem modelo de bola público treinado em celular |
| **Arremesso** | MediaPipe Pose full | Detector de aro (RF-DETR fine-tunado) + WASB-basquete | Cesta/erro, ângulo de soltura, tempo de soltura | Média-baixa: detector de aro precisa ser treinado |
| **Toque / manchete** | MediaPipe Pose full | VballNet (servidor) | Contagem de contatos, altura e estabilidade | Média: VballNet já validado na branch, precisa de fine-tuning em ginásio |
| **Saque** | MediaPipe Pose full | VballNet + gate de velocidade | Fase do lançamento, ponto de contato | Média-baixa: bola rápida e borrada (ver BlurBall [30]) |

---

## 9. Fontes

1. MediaPipe Pose Landmarker, guia oficial. https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker
2. MediaPipe Pose (documentação legada: modelos lite/full/heavy, mAP e latência no Pixel 3). https://github.com/google-ai-edge/mediapipe/blob/master/docs/solutions/pose.md ; blog TF.js BlazePose: https://blog.tensorflow.org/2021/05/high-fidelity-pose-tracking-with-mediapipe-blazepose-and-tfjs.html
3. Jiang et al., *RTMPose: Real-Time Multi-Person Pose Estimation based on MMPose*, arXiv:2303.07399. https://arxiv.org/abs/2303.07399
4. *RTMW: Real-Time Multi-Person 2D and 3D Whole-body Pose Estimation*, arXiv:2407.08634. https://arxiv.org/abs/2407.08634
5. Lu et al., *RTMO: Towards High-Performance One-Stage Real-Time Multi-Person Pose Estimation*, CVPR 2024. https://arxiv.org/abs/2312.07526
6. Roboflow, *RF-DETR Keypoint* (lançamento, jun/2026). https://blog.roboflow.com/real-time-keypoint-detection-with-rf-detr/ ; https://blog.roboflow.com/launch-rf-detr-keypoint-in-roboflow/ ; README: https://github.com/roboflow/rf-detr
7. Xu et al., *ViTPose*, arXiv:2204.12484, e *ViTPose++*, arXiv:2212.04246. https://arxiv.org/abs/2204.12484 ; https://github.com/ViTAE-Transformer/ViTPose
8. Raj, Wang, Gedeon, *TrackNetV4: Enhancing Fast Sports Object Tracking with Motion Attention Maps*, arXiv:2409.14543 (ICASSP 2025). https://arxiv.org/abs/2409.14543 ; https://tracknetv4.github.io
9. Khirodkar et al., *Sapiens: Foundation for Human Vision Models*, arXiv:2408.12569; card da licença: https://huggingface.co/facebook/sapiens-pose-0.6b
10. Tarashima et al., *Widely Applicable Strong Baseline for Sports Ball Detection and Tracking* (WASB), BMVC 2023, arXiv:2311.05237. https://arxiv.org/abs/2311.05237 ; https://github.com/nttcom/WASB-SBDT ; PDF: https://papers.bmvc2023.org/0310.pdf
11. Tabela de benchmarks do WASB por esporte (agregador). https://opencodepapers-b7572d.gitlab.io/papers/widely-applicable-strong-baseline-for-sports-ball-detection-and-tracking.html
12. Chen & Wang, *TrackNetV3: Enhancing ShuttleCock Tracking with Augmentations and Trajectory Rectification*, MMAsia 2023. https://people.cs.nycu.edu.tw/~yushuen/data/TrackNetV3.pdf ; https://github.com/qaz812345/TrackNetV3
13. *TrackNetV5: Residual-Driven Spatio-Temporal Refinement and Motion Direction Decoupling*, arXiv:2512.02789 (preprint). https://arxiv.org/abs/2512.02789
14. Liu & Wang, *MonoTrack: Shuttle Trajectory Reconstruction from Monocular Badminton Video*, CVPRW 2022, arXiv:2204.01899. https://arxiv.org/abs/2204.01899
15. VballNet e fast-volleyball-tracking-inference (asigatchov). https://github.com/asigatchov/vball-net ; https://github.com/asigatchov/fast-volleyball-tracking-inference
16. Balsalobre-Fernández et al., *The validity and reliability of an iPhone app for measuring vertical jump performance*, J Sports Sci, 2015. https://research.stmarys.ac.uk/id/eprint/1715/1/iPhone%20paper.pdf ; meta-análise 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC10656545
17. *Validity and reliability of My Jump 2 app ... elite women beach volleyball players*, 2024. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11104343/
18. *Advancing Field-Based Vertical Jump Analysis: Markerless Pose Estimation vs. Force Plates*. https://www.researchgate.net/publication/386904633
19. *Validation of Automated Countermovement Vertical Jump Analysis: Markerless Pose Estimation vs. 3D Marker-Based Motion Capture System*, Sensors 2024. https://pmc.ncbi.nlm.nih.gov/articles/PMC11511341/
20. *Accuracy of flight time and countermovement-jump height estimated from videos at different frame rates with MyJump*, 2023. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10108745/
21. Estudos sobre o efeito do pouso flexionado e o método modificado pelo quadril em vídeo de 240 fps: https://www.termedia.pl/doi/10.5114/biolsport.2023.118023 ; https://peerj.com/articles/17704.pdf ; https://www.mdpi.com/4193068 [NV: a atribuição exata de cada número a cada artigo não foi conferida no texto completo]
22. TensorFlow, *Pose estimation and classification on edge devices with MoveNet and TensorFlow Lite*, 2021. https://blog.tensorflow.org/2021/08/pose-estimation-and-classification-on-edge-devices-with-MoveNet-and-TensorFlow-Lite.html
23. Qualcomm AI Hub, RTMPose Body2d. https://aihub.qualcomm.com/mobile/models/rtmpose_body2d
24. RTMW3D no navegador (ONNX Runtime Web). https://mmla.gse.harvard.edu/tools/rtmw3d
25. Ultralytics YOLO11 (tabela de pose). https://docs.ultralytics.com/models/yolo11/ ; https://huggingface.co/Ultralytics/YOLO11
26. Licenciamento Ultralytics (AGPL-3.0 / Enterprise). https://www.ultralytics.com/license ; https://roboflow.com/model-licenses/yolo26
27. Google, *LiteRT.js*. https://developers.googleblog.com/en/litertjs-googles-high-performance-web-ai-inference/ ; https://developers.google.com/edge/litert/web
28. Huang et al., *TrackNet: A Deep Learning Network for Tracking High-speed and Tiny Objects in Sports Applications*, arXiv:1907.03698. https://arxiv.org/abs/1907.03698
29. *TOTNet: Occlusion-Aware Temporal Tracking for Robust Ball Detection in Sports Videos*, arXiv:2508.09650. https://arxiv.org/abs/2508.09650
30. Gossard et al., *BlurBall: Joint Ball and Motion Blur Estimation for Table Tennis Ball Tracking*, arXiv:2509.18387. https://arxiv.org/abs/2509.18387 ; https://cogsys-tuebingen.github.io/blurball
31. KTU, detecção de tabela, aro e rede com YOLOv5/v7/v9. https://ceur-ws.org/Vol-3885/paper26.pdf
32. Roboflow Universe, datasets de aro/cesta: https://universe.roboflow.com/baketball-final-project/people-basketball-rim-detect ; https://universe.roboflow.com/wen/basketball-80k5d ; https://universe.roboflow.com/baskettttttt/shot-detection-ndsad
33. basketball-shot-detection (Faster R-CNN). https://github.com/anishcd/basketball-shot-detection
34. Boussouf et al., *Volley3D: Unified 3D Full-Sequence Reconstruction from Monocular Broadcasts*, arXiv:2610.38358 [NV: visto apenas por espelho]. https://papers.cool/arxiv/2610.38358
35. Ibrahim et al., *A Hierarchical Deep Temporal Model for Group Activity Recognition*, CVPR 2016, arXiv:1511.06040. https://arxiv.org/abs/1511.06040 ; https://github.com/mostafa-saad/deep-activity-rec
36. *Group Activity Recognition using Unreliable Tracked Pose*, arXiv:2401.03262. https://arxiv.org/abs/2401.03262
37. Cui et al., *SportsMOT*, ICCV 2023, arXiv:2304.05170. https://github.com/MCG-NJU/SportsMOT
38. Van Zandycke et al., *DeepSportradar-v1*, arXiv:2208.08190. https://arxiv.org/abs/2208.08190 ; https://github.com/DeepSportradar/ball-3d-localization-challenge
39. Li et al., *MultiSports*, arXiv:2105.07404. https://arxiv.org/abs/2105.07404
40. Wu et al., *A Survey on Video Action Recognition in Sports: Datasets, Methods and Applications*, arXiv:2206.01038. https://arxiv.org/abs/2206.01038
41. MultiSubjects (Henu). https://huggingface.co/datasets/Henu-Software/Henu-MultiSubjects
42. Roboflow Universe, ações de vôlei. https://universe.roboflow.com/rf20vl/actions-zzid2-fsod-onfc
43. Ver [40], seção sobre datasets de vôlei.
44. Duan et al., *Revisiting Skeleton-based Action Recognition* (PoseC3D), CVPR 2022, arXiv:2104.13586. https://arxiv.org/abs/2104.13586
45. Duan et al., *PYSKL*, arXiv:2205.09443. https://github.com/kennymckormick/pyskl
46. *Quantifying Jump Height Using Markerless Motion Capture with a Single Smartphone*, arXiv:2302.10749. https://arxiv.org/abs/2302.10749

Referência de produto (não acadêmica): o HomeCourt (NEX Team) mede arremessos, velocidade do drible e salto vertical só com a câmera do iPhone/iPad, e só ofereceu "Real-Time Shot Science" a partir do iPhone XR/XS. https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424 . Isso mostra que o mercado resolveu o problema primeiro em aparelhos topo de linha, reforçando o risco R1.
