#!/bin/bash
# Rodada completa de bola, sequencial (tempo de GPU comparável).
BASE=$(cd $(dirname $0)/.. && pwd); cd $BASE
PY=$BASE/.venv/Scripts/python
for SPORT in volleyball basketball; do
  echo "######## $SPORT"
  bash scripts/run_wasb.sh $SPORT
  if [ $SPORT = volleyball ]; then EXT="vballnet_v1b vballnet_v1c tracknetv3 yolov8n yolo11x"; else EXT="vballnet_v1b yolov8n yolo11x"; fi
  $PY scripts/run_external.py $SPORT $EXT 2>&1 | grep -vi warn
  $PY scripts/evaluate.py $SPORT
done
