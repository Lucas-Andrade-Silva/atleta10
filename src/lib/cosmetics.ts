export type Slot="shirt"|"shorts"|"shoes"|"frame"|"theme"|"badge";
export type Item={id:string;name:string;slot:Slot;price:number;color:string;active:boolean};
export type Loadout=Partial<Record<Slot,Item>>;
export const SKINS=["#F2C9A5","#D9A27A","#B87A52","#8D5A3B","#5E3B26"] as const;
export type Hair="short"|"curly"|"long";
export const DEFAULT_AVATAR={skin:"#B87A52",hair:"short" as Hair};
export const SLOT_LABEL:Record<Slot,string>={shirt:"Uniformes",shorts:"Shorts",shoes:"Tênis",frame:"Molduras",theme:"Temas",badge:"Emblemas"};
export const DEMO_ITEMS:Item[]=[
 {id:"shirt-elite",name:"Uniforme Elite",slot:"shirt",price:150,color:"#CFF500",active:true},
 {id:"shirt-violet",name:"Uniforme Violeta",slot:"shirt",price:100,color:"#A78BFA",active:true},
 {id:"shorts-pro",name:"Shorts Pro",slot:"shorts",price:100,color:"#7B3FF2",active:true},
 {id:"shoes-nitro",name:"Tênis Nitro",slot:"shoes",price:200,color:"#4D8DFF",active:true},
 {id:"frame-gold",name:"Moldura Ouro",slot:"frame",price:250,color:"#EAB308",active:true},
 {id:"badge-arena",name:"Emblema Arena",slot:"badge",price:400,color:"#F97316",active:true},
 {id:"theme-violet",name:"Tema Violeta",slot:"theme",price:300,color:"#7B3FF2",active:true},
 {id:"theme-ocean",name:"Tema Ocean",slot:"theme",price:300,color:"#38BDF8",active:true},
 {id:"theme-midnight",name:"Tema Midnight",slot:"theme",price:200,color:"#CFF500",active:true}
];
