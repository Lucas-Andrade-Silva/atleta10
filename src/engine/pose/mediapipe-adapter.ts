// Liga o MediaPipe Pose Landmarker ao formato de dados do Atleta10.
import type {PoseFrame} from "@/contracts/attempt";
// Dos 33 pontos que o MediaPipe encontra, o motor usa só estes 17, identificados pelo número de cada um.
export const NAMES:Record<number,string>={0:"nose",11:"left_shoulder",12:"right_shoulder",13:"left_elbow",14:"right_elbow",15:"left_wrist",16:"right_wrist",23:"left_hip",24:"right_hip",25:"left_knee",26:"right_knee",27:"left_ankle",28:"right_ankle",29:"left_heel",30:"right_heel",31:"left_foot_index",32:"right_foot_index"};
// Ponto como o MediaPipe entrega: posição de 0 a 1 na imagem e a chance de estar visível.
export type ModelPoint={x:number;y:number;visibility?:number};
// Converte o resultado do modelo num quadro do Atleta10. Os pontos só são preenchidos quando há
// exatamente uma pessoa, e a visibilidade do MediaPipe é usada como confiança de cada ponto.
export function adaptPose(poses:ModelPoint[][],timestampMs:number,width:number,height:number):PoseFrame{
 const landmarks:PoseFrame["landmarks"]={};
 if(poses.length===1)for(const [i,name] of Object.entries(NAMES)){const p=poses[0][Number(i)];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))landmarks[name]={x:p.x,y:p.y,confidence:Math.max(0,Math.min(1,p.visibility??0)),estimated:false};}
 return {timestampMs,width,height,athleteCount:poses.length,landmarks};
}
// Baixa e prepara o modelo de pose, na versão leve (lite) por padrão ou na completa (full),
// rodando no processador do celular, em modo de vídeo. Ele procura até duas pessoas para que
// o motor perceba quando há mais de uma.
export async function createPoseModel(quality:"lite"|"full"="lite"){
 const {FilesetResolver,PoseLandmarker}=await import("@mediapipe/tasks-vision");
 const resolver=await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm");
 return PoseLandmarker.createFromOptions(resolver,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_"+quality+"/float16/1/pose_landmarker_"+quality+".task",delegate:"CPU"},runningMode:"VIDEO",numPoses:2,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5});
}
