#!/bin/bash
# Remede o FPS dos melhores modelos de vôlei com a GPU livre (partidas 4 e 5, 16 clipes).
BASE=$(cd $(dirname $0)/.. && pwd); cd $BASE/WASB-SBDT/src
PY=$BASE/.venv/Scripts/python; W=../../pretrained_weights; mkdir -p $BASE/results/fps
COMMON="dataset.root_dir=../../datasets/volleyball dataset.test.matches=[4,5] runner.gpus=[0] dataloader.test_num_workers=0 dataloader.inference_video_num_workers=0"
run() { name=$1; shift; export ATLETA10_DUMP=$BASE/results/fps/$name.csv; : > $ATLETA10_DUMP; : > $ATLETA10_DUMP.time
  $PY main.py --config-name=eval dataset=volleyball "$@" $COMMON hydra.run.dir=$BASE/results/hydra/fps/$name 2>&1 | grep FPS; echo "== $name"; }
run wasb_step3 model=wasb detector.model_path=$W/wasb_volleyball_best.pth.tar
run wasb_step1 model=wasb detector.step=1 detector.model_path=$W/wasb_volleyball_best.pth.tar
run monotrack model=monotrack detector.postprocessor.use_hm_weight=False detector.model_path=$W/monotrack_volleyball_best.pth.tar tracker=intra_frame_peak
run deepball model=deepball detector=deepball detector.model_path=$W/deepball_volleyball_best.pth.tar detector.step=1 tracker=intra_frame_peak
