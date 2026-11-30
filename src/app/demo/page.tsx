import CoachDemo from "@/components/voice/coach-demo";
import {validCustomVoice} from "@/engine/voice/voice-design.mjs";
import {Wordmark} from "@/components/ui";
export const dynamic="force-dynamic";
export default function Demo(){const allowNatural=process.env.NODE_ENV==="development"&&process.env.VOICE_DEMO_LOCAL_ENABLED==="true";return <div className="dark"><main className="dark-shell cg-shell voice-demo-shell"><header className="topbar"><a href="/bem-vindo" className="icon-btn" aria-label="Voltar">‹</a><Wordmark light height={28}/><span className="pill pill-lime">Demo</span></header><h1 className="t-title1">Treinador por voz</h1><p className="t-sub muted">Experimente a orientação de gravação, sem avaliação esportiva real.</p><CoachDemo allowNatural={allowNatural} customVoice={allowNatural&&validCustomVoice(process.env.OPENAI_LIVE_RAFA_VOICE_ID)}/></main></div>}
