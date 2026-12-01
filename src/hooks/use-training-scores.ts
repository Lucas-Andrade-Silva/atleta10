"use client";
import {useEffect,useState} from "react";
import {bestScores} from "@/lib/catalog";
import {experimentalScores,trainingHistory,TRAINING_CHANGED} from "@/lib/training-history";
import {useAuth} from "@/lib/auth";
export function useTrainingScores(){
 const {activities,session}=useAuth();const user=session?.user.id;
 const [local,setLocal]=useState<{user:string;best:Record<string,number>}|null>(null);
 useEffect(()=>{const read=()=>setLocal(user?{user,best:experimentalScores(trainingHistory(user))}:null);read();window.addEventListener(TRAINING_CHANGED,read);window.addEventListener("storage",read);return()=>{window.removeEventListener(TRAINING_CHANGED,read);window.removeEventListener("storage",read)}},[user]);
 const best=bestScores(activities);
 if(local&&local.user===user)for(const [id,score] of Object.entries(local.best))best[id]=Math.max(best[id]??0,score);
 return best;
}
