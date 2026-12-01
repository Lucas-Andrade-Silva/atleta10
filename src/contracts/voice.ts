export type VoiceEngine="mini"|"full"|"live";
export type VoiceMode="local"|"natural";
export type VoiceCue={id:string;text:string;stage:number};
export type VoiceStyle="calm"|"technical"|"motivating";
export type CoachContext={title:string;shortJump?:boolean;ready?:boolean};
export type VoicePreferences={enabled:boolean;style:VoiceStyle;voice:"marin"|"cedar"|"tempo"|"bossa"|"rafa";rate:number;engine?:VoiceEngine};
export const DEFAULT_VOICE:VoicePreferences={enabled:false,style:"calm",voice:"marin",rate:1};
