import CoachDemo from "@/components/voice/coach-demo";
export const dynamic="force-dynamic";
export default function Demo(){const allowNatural=process.env.NODE_ENV==="development"&&process.env.VOICE_DEMO_LOCAL_ENABLED==="true";return <div className="dark"><main className="dark-shell"><a className="link-btn" href="/bem-vindo">← Atleta10</a><h1 className="t-title1">Demonstração Atleta10</h1><p>Experimente a orientação inteligente de gravação.</p><CoachDemo allowNatural={allowNatural}/></main></div>}
