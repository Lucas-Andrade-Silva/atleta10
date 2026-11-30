import type {Hair,Loadout} from "@/lib/cosmetics";
export default function PlayerAvatar({skin="#B87A52",hair="short",loadout={},size=180}:{skin?:string;hair?:Hair;loadout?:Loadout;size?:number}){
 const shirt=loadout.shirt?.color??"#CFF500",shorts=loadout.shorts?.color??"#252535",shoes=loadout.shoes?.color??"#F5F5F5";
 return <svg width={size} viewBox="0 0 240 300" role="img" aria-label="Avatar esportivo personalizado" style={{maxWidth:"100%",height:"auto"}}>
 <ellipse cx="120" cy="284" rx="70" ry="8" fill="currentColor" opacity=".12"/>
 {loadout.frame&&<rect x="4" y="4" width="232" height="292" rx="25" fill="none" stroke={loadout.frame.color} strokeWidth="5"/>}
 <g stroke="#252535" strokeWidth="2" strokeLinejoin="round">
 <path d="M86 181L82 247 78 267 101 267 120 202 139 267 162 267 158 247 154 181Z" fill={skin}/>
 <path d="M78 253H105L101 270H78Z M135 253H162V270H139Z" fill="#fff"/>
 <path d="M78 266H101L108 285H62Q59 272 78 266Z M139 266H162Q181 272 178 285H132Z" fill={shoes}/>
 <path d="M88 88Q70 89 65 117L50 164Q47 176 58 179Q68 179 75 162L90 121 M152 88Q170 89 175 117L190 164Q193 176 182 179Q172 179 165 162L150 121" fill={skin}/>
 <path d="M85 153H155L165 215 130 219 120 191 110 219 75 215Z" fill={shorts}/>
 <path d="M106 72V91H134V72" fill={skin}/>
 <path d="M88 87L103 81Q120 99 137 81L152 87 166 109 154 164Q120 172 86 164L74 109Z" fill={shirt}/>
 <ellipse cx="88" cy="49" rx="8" ry="10" fill={skin}/><ellipse cx="152" cy="49" rx="8" ry="10" fill={skin}/>
 <path d="M89 28Q120 1 151 28L153 55Q149 78 120 80Q91 78 87 55Z" fill={skin}/>
 {hair==="curly"?<g fill="#29252b">{[90,103,120,137,150].map((x,i)=><circle key={x} cx={x} cy={i===0||i===4?25:15} r="12"/>)}</g>:<path d="M88 35L86 22Q91 4 120 5Q153 4 154 35L143 26 127 29 112 22 99 34Z" fill="#29252b"/>}
 {hair==="long"&&<path d="M151 23Q174 12 174 39L169 87 156 78 163 39Z" fill="#29252b"/>}
 </g><path d="M98 46L109 44 M131 44L142 46 M111 64Q120 70 129 64" stroke="#51352b" fill="none" strokeWidth="2.5" strokeLinecap="round"/>
 <circle cx="105" cy="50" r="3" fill="#27232a"/><circle cx="135" cy="50" r="3" fill="#27232a"/>
 <text x="120" y="137" fontSize="32" fontWeight="900" textAnchor="middle" fill="#202020" stroke="#fff" strokeWidth=".5">10</text>
 {loadout.badge&&<circle cx="143" cy="101" r="7" fill={loadout.badge.color} stroke="#222"/>}</svg>
}
