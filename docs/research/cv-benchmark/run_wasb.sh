#!/bin/bash
# Roda os 7 modelos do WASB-SBDT num esporte e grava as predições em results/<esporte>/<modelo>.csv
SPORT=${1:-volleyball}
BASE=$(cd $(dirname $0)/.. && pwd)
cd $BASE/WASB-SBDT/src
PY=$BASE/.venv/Scripts/python
W=../../pretrained_weights
if [ "$SPORT" = basketball ]; then DS="dataset.root_dir=../../datasets/deepsport_wasb dataset.test.matches=[0]"; else DS="dataset.root_dir=../../datasets/volleyball"; fi
COMMON="$DS runner.gpus=[0] dataloader.test_num_workers=0 dataloader.inference_video_num_workers=0 dataloader.train_num_workers=0"
run() { name=$1; shift
  export ATLETA10_DUMP=$BASE/results/$SPORT/$name.csv; mkdir -p $BASE/results/$SPORT
  : > $ATLETA10_DUMP; : > $ATLETA10_DUMP.time
  $PY main.py --config-name=eval dataset=volleyball "$@" $COMMON hydra.run.dir=$BASE/results/hydra/$SPORT/$name 2>&1 | grep -E "TOTAL|FPS|Error|error" | tail -3
  echo "== $name done"; }
run wasb_step3 model=wasb detector.model_path=$W/wasb_${SPORT}_best.pth.tar
run wasb_step1 model=wasb detector.step=1 detector.model_path=$W/wasb_${SPORT}_best.pth.tar
run monotrack model=monotrack detector.postprocessor.use_hm_weight=False detector.model_path=$W/monotrack_${SPORT}_best.pth.tar tracker=intra_frame_peak
run restracknetv2 model=restracknetv2 detector.postprocessor.use_hm_weight=False detector.model_path=$W/restracknetv2_${SPORT}_best.pth.tar tracker=intra_frame_peak
run tracknetv2 model=tracknetv2 detector.postprocessor.use_hm_weight=False detector.model_path=$W/tracknetv2_${SPORT}_best.pth.tar tracker=intra_frame_peak
run ballseg model=ballseg detector.step=1 detector.postprocessor.use_hm_weight=False detector.model_path=$W/ballseg_${SPORT}_best.pth.tar tracker=intra_frame_peak
run deepball model=deepball detector=deepball detector.model_path=$W/deepball_${SPORT}_best.pth.tar detector.step=1 tracker=intra_frame_peak
run deepball_large model=deepball_large detector=deepball detector.model_path=$W/deepball-large_${SPORT}_best.pth.tar detector.step=1 tracker=intra_frame_peak
