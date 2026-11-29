# Benchmark de visão computacional: bola e pose em vôlei e basquete

> Atleta10 (antigo MOVA Brasil), Hack Brasil 2026. Medido em 28/11/2026 numa RTX 3050 Laptop (6 GB).
> Cenário pedido: quadra, câmera fixa, vídeo na horizontal.
> Pesquisa que motivou este teste: [cv-modelos-volei-basquete.md](cv-modelos-volei-basquete.md).
> Scripts, tabelas brutas e patches do WASB: [cv-benchmark/](cv-benchmark/).

## Resumo

| Pergunta | Resposta | Confiança |
|---|---|---|
| Melhor modelo de bola no **vôlei** | **WASB** (pesos de vôlei, MIT). F1 0,955 a 10 px com passo 3, 26 FPS na RTX 3050 | Alta: 4.992 quadros com gabarito |
| Melhor modelo de bola no **basquete** | **Nenhum modelo pronto serve.** Os pesos de basquete (NBA) não transferem para outra câmera fixa: o melhor foi o YOLO11x genérico, com 16% de recall | Alta para "não transfere"; o cenário do celular perto da quadra **não foi testado** |
| Melhor modelo de **pose** (pés) | **RTMPose com pés (Halpe-26)**: 94–95% dos pés a menos de 10% da altura do jogador; o RTMPose-s leva 15 ms em CPU | Média-alta: 2.208 jogadores de basquete com gabarito dos pés |
| Modelo de bola atual da branch `teste/tracknet-bola` (VballNet V1b) | Fica muito atrás no vôlei de quadra: F1 0,48 a 10 px | Alta |

**Recomendação:**
1. **Vôlei:** trocar o VballNet pelo **WASB com pesos de vôlei** no servidor, com passo 3 (custo × acerto) ou passo 1 (acerto máximo).
2. **Basquete:** gravar 2 ou 3 clipes no cenário real (celular fixo na horizontal, perto da quadra) e testar o WASB e o YOLO11x neles **antes** de decidir. Se falharem, fazer ajuste fino de um detector de bola e aro (RF-DETR, Apache 2.0) e usar a pose para limitar a busca à região da mão e do aro.
3. **Pose:** usar o **RTMPose-s Halpe-26** no servidor (precisa de detector de pessoa antes) e manter o MediaPipe no aparelho só quando o atleta ocupa boa parte do quadro.

---

## 1. Dados de teste

| Esporte | Dataset | O que tem | Licença | Como entrou no teste |
|---|---|---|---|---|
| Vôlei | Volleyball Dataset (Ibrahim et al., CVPR 2016) + rótulos de bola de Perez et al. (2022) | Jogos de transmissão, câmera lateral alta e horizontal, 1280×720, 41 quadros por clipe, bola marcada em todos os quadros | Código BSD-2; dados sem licença explícita (vídeos do YouTube). **Uso só interno** | 8 clipes aleatórios (semente 0) de cada uma das 16 partidas de **teste** oficiais = 128 clipes, 5.248 quadros. Baixados por leitura parcial do zip de 58 GB |
| Basquete | DeepSport (Van Zandycke et al., Keemotion) | Câmeras **fixas** de ginásio profissional, 2–5 Mpx, pares de quadros com 40 ms de intervalo, bola e pés anotados em 3D com calibração | **CC BY-NC-ND 4.0** (não comercial). **Uso só interno** | 310 imagens; 155 com bola anotada (136 visível); 2.208 jogadores inteiros na imagem com altura ≥ 80 px |

O dataset de basquete do WASB (NBA, ~135 GB) só é liberado por pedido ao autor e para pesquisa, por isso não entrou.

**Nenhum desses dados pode aparecer na demo pública:** o regulamento exige dados sintéticos e as licenças não permitem uso comercial.

---

## 2. Bola: vôlei

Métrica igual à do WASB: por quadro, TP se a predição estiver a menos do limiar do gabarito; FP1 se estiver longe; FP2 se previu bola onde não há; FN se não previu bola onde há. Avaliado nos 4.992 quadros que todos os modelos predisseram (4.628 com bola visível).

| Modelo | Pesos | F1 @4 px | F1 @10 px | Precisão @10 | Recall @10 | Erro mediano | FPS (GPU livre)¹ |
|---|---|---|---|---|---|---|---|
| **WASB passo 1** | vôlei | **0,886** | **0,973** | 0,981 | 0,965 | 2,4 px | ~9 |
| **WASB passo 3** | vôlei | 0,869 | 0,955 | 0,983 | 0,929 | 2,3 px | **26** |
| MonoTrack | vôlei | 0,854 | 0,947 | 0,976 | 0,920 | 2,4 px | 36 |
| ResTrackNetV2 | vôlei | 0,844 | 0,935 | 0,986 | 0,890 | 2,4 px | — |
| TrackNetV2 | vôlei | 0,839 | 0,923 | 0,984 | 0,870 | 2,3 px | — |
| DeepBall-Large | vôlei | 0,694 | 0,907 | 0,960 | 0,859 | 3,2 px | — |
| DeepBall | vôlei | 0,640 | 0,872 | 0,925 | 0,824 | 3,2 px | 25 |
| VballNet V1b (padrão da branch) | vôlei (praia/outro) | 0,336 | 0,481 | 0,663 | 0,377 | 4,5 px | — |
| VballNet V1c | vôlei (praia/outro) | 0,225 | 0,360 | 0,335 | 0,389 | 339 px | — |
| BallSeg | vôlei | 0,195 | 0,291 | 0,917 | 0,173 | 3,5 px | — |
| TrackNetV3 (sem InpaintNet) | **badminton** | 0,156 | 0,245 | 0,371 | 0,183 | 273 px | — |
| YOLOv8n "sports ball" | COCO genérico | 0,132 | 0,153 | 0,286 | 0,104 | 278 px | — |
| YOLO11x "sports ball" | COCO genérico | 0,062 | 0,075 | 0,586 | 0,040 | 4,0 px | — |

¹ O FPS foi medido de novo com a GPU livre em 16 clipes (partidas 4 e 5) e inclui a leitura dos JPEG. "—" significa que esse modelo só foi medido com a GPU dividida com outro programa ([cv-benchmark/volleyball_ball.md](cv-benchmark/volleyball_ball.md)), e esses números não servem como referência absoluta.

**Leitura:**
- **O teste reproduz o artigo.** O WASB passo 3 deu F1 0,869 a 4 px; o artigo publica 88,0 no teste completo, e o recorte usou 128 dos 1.337 clipes.
- **A família TrackNet/WASB com pesos do esporte certo fica toda acima de 0,92 a 10 px.** O que muda é o recall: o WASB perde menos a bola.
- **O erro mediano de 273–339 px do TrackNetV3, do VballNet V1c e do YOLOv8n é o mesmo sintoma visto antes no projeto: a bola confundida com outros objetos.** Pesos de outro esporte (badminton), de outro domínio (praia, Shorts) ou genéricos (COCO) escolhem o objeto errado.
- O YOLO11x é preciso quando acha a bola (0,59), mas quase nunca acha (recall 0,04): a bola de vôlei na transmissão é pequena e borrada demais para um detector de quadro único.

## 3. Bola: basquete

Cada imagem do DeepSport virou um clipe de 3 quadros [t0, t0, t0+40 ms], porque o dataset só tem 2 quadros por instante. A avaliação é no quadro t0.

| Modelo | Pesos | Acertos @10 px | Recall @10 | Precisão @10 |
|---|---|---|---|---|
| YOLO11x "sports ball" | COCO genérico | **22 / 136** | 0,164 | 0,700 |
| YOLOv8n "sports ball" | COCO genérico | 8 / 136 | 0,061 | 0,615 |
| MonoTrack | basquete (NBA) | 5 / 136 | 0,039 | 0,278 |
| DeepBall-Large | basquete (NBA) | 6 / 136 | 0,045 | 0,152 |
| BallSeg | basquete (NBA) | 3 / 136 | 0,022 | 0,600 |
| WASB passo 1 e passo 3 | basquete (NBA) | 1 / 136 | 0,007 | 0,500 |
| TrackNetV2, ResTrackNetV2, DeepBall | basquete (NBA) | 0 / 136 | 0 | 0 |
| VballNet V1b | vôlei | 6 / 136 | 0,045 | 0,135 |

**Diagnóstico, para descartar erro da minha adaptação:**
- Com o limiar de score do WASB reduzido de 0,5 para 0,05, só 8 das 136 predições caíram a menos de 20 px da bola.
- Com recorte 16:9 (formato da NBA) e ordem dos quadros [t0, t0, t+40]: WASB 1/136, DeepBall 0/136.
- O DeepBall usa **um quadro só**, então a falta do terceiro quadro não explica o resultado dele.
- A projeção do gabarito foi conferida visualmente (bola e pés caem certos na imagem).

**Conclusão:** os pesos de basquete foram treinados em transmissão da NBA (câmera lateral, 16:9) e não transferem para uma câmera fixa alta de outro ginásio. Isso é diferente do vôlei, onde treino e teste vêm do mesmo tipo de vídeo. **Não testamos** o cenário real do Atleta10 (celular no tripé, perto da quadra, bola grande na imagem), onde um detector genérico tende a ir melhor que aqui.

### 3.1 Basquete no cenário do Atleta10: vídeo amador, câmera fixa, um atleta

Teste feito depois, em 28/11. Usei o vídeo `video_test_5.mp4` do repositório
[avishah3/AI-Basketball-Shot-Detection-Tracker](https://github.com/avishah3/AI-Basketball-Shot-Detection-Tracker):
960×540, 30 fps, 113 s, câmera fixa na horizontal, um atleta driblando e arremessando.
**O vídeo não tem gabarito.** A referência foi montada assim:
- 676 quadros, um a cada 5;
- referência por consenso: posição em que ≥ 3 modelos concordam a menos de 15 px, encontrada em 284 quadros;
- somadas as detecções do YOLO11x, que acertou 20 de 20 numa auditoria visual das detecções fora do consenso;
- total de 340 quadros com bola na referência.

O recall abaixo é um **limite aproximado**: a referência favorece o YOLO11x por construção e deixa de fora acertos que só outro modelo teve.

| Modelo | Treinado em | Detecções | Acertos na referência | Recall aprox. | Auditoria visual das detecções fora do consenso | Licença |
|---|---|---|---|---|---|---|
| **YOLO26m fine-tuned** ([446f6e6e79](https://huggingface.co/446f6e6e79/YOLO-basketball-fineTuned)) | jogo universitário | 391 | 291 | **0,86** | 17/20 corretas; erra na placa "1" da parede (27 repetições) | MIT no card, mas treinado com Ultralytics (veja abaixo) |
| **YOLO11x COCO "sports ball"** | genérico | 289 | 289 | 0,85 | **20/20 corretas**, inclusive no drible | AGPL-3.0 (Ultralytics) |
| YOLO11m fine-tuned (446f6e6e79) | jogo universitário | 270 | 213 | 0,63 | ~14/20; confunde o aro e a rede | idem YOLO26m |
| YOLOv8 do avishah3 | arremessos amadores | 279 | 212 | 0,62 | ~11/20; **confunde a cabeça do atleta** com a bola | **sem licença** |
| YOLOv8n do E-BARD | NBA | 150 | 127 | 0,37 | — | CC BY 4.0 |
| WASB, pesos de basquete | NBA | 130 | 110 | 0,32 | — | MIT |
| YOLOv8n COCO (o fallback de hoje) | genérico | 33 | 33 | 0,10 | — | AGPL-3.0 |
| WASB, pesos de vôlei | vôlei | 16 | 4 | 0,01 | — | MIT |

Folhas de auditoria: [img/](cv-benchmark/img/).

**Leitura:**
- **No cenário do Atleta10 a bola de basquete é grande na imagem, e detectores de quadro único funcionam bem**, ao contrário da câmera alta de arena do DeepSport. O YOLO11x genérico e o YOLO26m ajustado para basquete acham a bola em ~85% dos quadros da referência.
- Os modelos temporais (WASB) não ajudam aqui. Os pesos de basquete vêm de transmissão da NBA e os de vôlei não servem para basquete.
- Os erros que sobram são **objetos fixos** (placa na parede, aro, rede) e **a cabeça do atleta**. Os dois casos são fáceis de filtrar: objeto que não se move com a câmera fixa, e candidato colado à cabeça na pose.
- **Licença:** a Ultralytics afirma que modelos treinados com a biblioteca dela ficam sob AGPL-3.0, então o rótulo "MIT" do card do YOLO26m é questionável. Para o produto, o caminho limpo é treinar um **RF-DETR (Apache 2.0)**, usando o YOLO11x e o YOLO26m só como **rotuladores automáticos** dos nossos vídeos, com revisão humana.
- Limites: é **um vídeo só**, com um atleta e uma quadra, e sem gabarito manual.

## 4. Pose: pés dos jogadores (DeepSport)

Cenário de um atleta: recorte em volta de cada jogador anotado, e o modelo escolhe a pessoa mais central do recorte, sem usar o gabarito. O "pé" é a média entre calcanhar e dedão quando o modelo tem pés; senão, o tornozelo. O gabarito tem os 2 pés (sem esquerdo/direito), e uso a melhor atribuição. O erro é normalizado pela altura do jogador em pixels.

| Modelo | Pés? | Achou a pessoa | Pé @10% da altura | Pé @5% | Erro mediano (quando acha) | Tempo/recorte | Hardware |
|---|---|---|---|---|---|---|---|
| **RTMPose-m Halpe-26** | sim | 100%² | **95,0%** | **89,4%** | 0,017 | 35 ms | CPU (onnxruntime) |
| **RTMPose-s Halpe-26** | sim | 100%² | 93,7% | 86,4% | 0,020 | **15 ms** | CPU (onnxruntime) |
| RTMPose-m COCO-17 | não | 100%² | 93,2% | 30,5% | 0,059 | 34 ms | CPU |
| RF-DETR Keypoint (preview) | não | 99,8% | 91,2% | 43,9% | 0,053 | 103 ms | GPU |
| YOLO11x-pose | não | 99,1% | 82,0% | 34,7% | 0,060 | 55 ms | GPU |
| YOLO11n-pose | não | 97,6% | 69,0% | 29,5% | 0,071 | 17 ms | GPU |
| MediaPipe heavy | sim | 72,3% | 58,8% | 52,1% | 0,022 | 105 ms | CPU |
| MediaPipe full | sim | 70,7% | 55,7% | 46,9% | 0,028 | 43 ms | CPU |
| MediaPipe lite | sim | 71,3% | 51,0% | 38,6% | 0,044 | 35 ms | CPU |

² O RTMPose é top-down: recebeu a caixa do recorte e por isso sempre "acha". No app ele precisa de um detector de pessoa antes (o rtmlib usa o YOLOX). Os outros modelos detectam a pessoa sozinhos.

**Leitura:**
- **Ter pontos de calcanhar e dedão faz diferença na precisão fina.** Com 5% da altura (~9 cm num adulto), o Halpe-26 acerta 86–89% e os modelos só com tornozelo ficam em 30–44%. Isso pesa no salto vertical, que depende do instante em que o pé sai do chão.
- **O MediaPipe é preciso quando acha a pessoa** (erro mediano de 0,022–0,028, perto do RTMPose), **mas não acha em ~29% dos recortes**: jogadores pequenos, de costas ou sobrepostos. No app, com um atleta só e grande no quadro, a taxa deve ser maior. Isso **não foi medido**.
- O RF-DETR Keypoint é o melhor dos modelos de detecção própria, mas não tem pés e é o mais lento.

## 5. Recomendação de stack

| Exercício | Pose | Bola | Onde |
|---|---|---|---|
| Salto, agilidade | MediaPipe no aparelho (tempo real) e **RTMPose-s Halpe-26** no servidor para a medida final | — | Aparelho + servidor |
| Toque, manchete, saque (vôlei) | RTMPose-s Halpe-26 | **WASB vôlei** (passo 3; passo 1 se o tempo permitir) | Servidor |
| Drible, arremesso (basquete) | RTMPose-s Halpe-26 | **A definir com vídeo real**: YOLO11x/RF-DETR ajustado + aro, com busca guiada pela pose | Servidor |

## 6. Limites deste teste

- **Os dados são de transmissão e de câmera de arena, não de celular.** Mostram qual modelo generaliza, mas não substituem um teste com vídeo do próprio Atleta10.
- **No basquete, os modelos temporais rodaram com 2 quadros reais em vez de 3.** O diagnóstico com modelos de quadro único indica que isso não muda a conclusão.
- **Vôlei:** 128 de 1.337 clipes de teste, ou ~10%. A ordem entre os modelos é estável, mas os números absolutos têm margem.
- **O FPS é de uma GPU de notebook e não vale para o celular.** No aparelho só foi medido o MediaPipe em CPU de PC.
- **Licenças:**
  - O WASB e seus pesos são MIT.
  - O RTMPose (rtmlib/MMPose) é Apache 2.0.
  - O Ultralytics (YOLO) é AGPL-3.0.
  - Os datasets usados são não comerciais e servem só para este teste interno.
- **Patches no WASB-SBDT** ([cv-benchmark/wasb-sbdt-patches.diff](cv-benchmark/wasb-sbdt-patches.diff)): gravação das predições por quadro, aliases removidos no NumPy 2 e correção de um bug do amostrador com clipes curtos. Nenhum muda a inferência.

## 7. Como reproduzir

Pasta de trabalho: `C:\INTELI\hackaton\Hackas\mova-cv-benchmark`, com venv, pesos e datasets, ~5 GB. Pode ser apagada; os modelos do RTMPose ficam também em `%USERPROFILE%\.cache\rtmlib`.

1. `git clone https://github.com/nttcom/WASB-SBDT` e aplicar o patch.
2. Baixar os pesos de vôlei e basquete com `gdown`, usando os IDs de `src/setup_scripts/setup_weights.sh`.
3. Vôlei: `python fetch_volleyball_subset.py 8 datasets/volleyball/videos`, mais os rótulos de bola (Drive `1urZpZiiepC85JD1u3VeURgUpztRgI0yl`).
4. Basquete: `kaggle datasets download -d gabrielvanzandycke/deepsport-dataset --unzip`, depois `python prepare_deepsport_wasb.py`.
5. Rodar `bash run_all_ball.sh`, `bash fps_check.sh` e `python pose_bench.py`.
