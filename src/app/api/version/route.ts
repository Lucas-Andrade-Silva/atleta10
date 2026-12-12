// Rota pública em /api/version. Mostra qual commit do repositório gerou o site que está
// no ar, para que qualquer pessoa confira se o link publicado corresponde ao código do
// GitHub. Os valores vêm das variáveis que a Vercel preenche em cada deploy; fora da
// Vercel, o commit aparece como nulo e o ambiente como local.
export const dynamic = "force-static";

export function GET() {
  return Response.json({
    commit: process.env.VERCEL_GIT_COMMIT_SHA || null,
    branch: process.env.VERCEL_GIT_COMMIT_REF || null,
    environment: process.env.VERCEL_ENV || "local",
    repository: "https://github.com/Lucas-Andrade-Silva/atleta10",
  });
}
