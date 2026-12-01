# Android — Atleta10

O APK é uma Trusted Web Activity, não um segundo frontend. Usa o domínio HTTPS de produção, o mesmo Next.js e o mesmo banco. A câmera continua sujeita às permissões do navegador e à flag privada de captura; não habilitar captura pública apenas para o APK.

**Compatibilidade mínima:** Android 7.0 (API 24), exigido por androidbrowserhelper 2.8.0. O Chrome ou outro navegador compatível com TWA deve estar atualizado.

## Primeira distribuição

1. Escolha e preserve o identificador `br.com.atleta10.app` e o host `atleta10.vercel.app` (decisões iniciais; mudar após publicar pode quebrar atualizações).
2. Gere **uma única** chave de distribuição em máquina confiável, com backup criptografado:
   ```sh
   keytool -genkeypair -keystore atleta10.keystore -alias atleta10 -keyalg RSA -keysize 2048 -validity 10000
   keytool -list -v -keystore atleta10.keystore -alias atleta10
   ```
   Configure os GitHub Actions Secrets `ANDROID_KEYSTORE_BASE64` (arquivo em Base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`. Não envie a chave/senhas em chats, issues, commits ou logs. Base64 não é criptografia.
3. Configure na Vercel, ambiente Production, `ANDROID_CERT_SHA256` com o fingerprint SHA-256 público (32 bytes separados por dois-pontos) do certificado; faça redeploy. A URL `https://atleta10.vercel.app/.well-known/assetlinks.json` deve devolver JSON sem redirecionamento com o pacote e certificado corretos. Ausência/valor inválido devolve array vazio, nunca uma associação fictícia.
4. Após merge na main, abra Actions → Android APK → Run workflow. Deixe publish desmarcado inicialmente. O job gera APK e AAB assinados, verifica o APK e disponibiliza artefatos e checksums. O build usa Bubblewrap 1.27.0; o projeto Gradle é gerado, não versionado. O Bubblewrap gera o projeto; o CI executa Gradle assembleRelease e bundleRelease, alinha o APK e assina os dois formatos em etapa separada. Isso não substitui os testes de qualidade.
5. Baixe o artefato e instale em pelo menos dois aparelhos com Chrome atualizado. Teste o checklist abaixo. Verifique assinatura e associação antes de distribuir.
6. Execute novamente com publish marcado **apenas após QA**. O workflow compara o certificado real com Digital Asset Links de produção antes de criar a release `android-v1.0.0`. Após confirmar o arquivo publicado, defina na Vercel `ANDROID_APK_VERSION=1.0.0` e redeploy. Até lá, /download não apresenta link de APK não confirmado.
7. Para próximas versões nativas, altere appVersionName/appVersion e incremente appVersionCode em android/twa-manifest.json, mantendo pacote e chave. Não é necessário novo APK para mudanças puramente web.

## Build local (Linux/macOS)

Node 22, JDK 17, Android SDK e Bubblewrap 1.27.0. Configure os caminhos no ~/.bubblewrap/config.json seguindo o README oficial do Bubblewrap. Acesse o host e o ícone antes do build.

```sh
npm install -g @bubblewrap/cli@1.27.0
mkdir -p android/generated
cp android/twa-manifest.json android/generated/
cd android/generated
bubblewrap update --skipVersionUpgrade
bubblewrap build --skipPwaValidation --signingKeyPath=/caminho/seguro/atleta10.keystore --signingKeyAlias=atleta10
```

## Checklist de aceite (pendente de execução em aparelhos)

- Instalação por APK, atualização sobre a versão anterior, abertura sem barra de endereço (Digital Asset Links validado).
- Login, cadastro, logout, reabertura, mesma conta e dados no site e app; não presumir sessão compartilhada em todos os browsers.
- Exercícios, moedas, perfil, ranking e navegação/voltar; links externos abrem como links externos.
- Modo offline: fallback público, reconexão, nenhum dado autenticado no cache, nenhuma tentativa fictícia.
- Teste câmera em ambiente autorizado: permissão concedida/negada, câmera frontal/traseira, MediaPipe/WASM, memória, interrupção, rotação, retorno ao app. Captura continua experimental.
- APK e AAB assinados, checksum, package ID, versão e certificado conferidos; download público somente depois do QA.
- iPhone: instalação pelo Safari, sem APK. Notificações push, offline de treinos e Play Store não integram o escopo inicial.

Referência: https://github.com/GoogleChromeLabs/bubblewrap/blob/main/packages/cli/README.md
