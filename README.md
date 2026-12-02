# Landing page · EG Intelligence (v1)

Link de aprovação: https://mktalumisoft.github.io/eg-intelligence-landing/

Mesma linha da LP do Studio 3D (versão B), com a identidade do EG Intelligence.

## Estrutura
- `index.html`, `css/style.css`, `js/main.js`: site estático, sem dependências nem build.
- `js/config.js`: link do "Entrar" (login), WhatsApp do comercial, mensagem padrão e e-mail. Cada botão de WhatsApp tem a própria mensagem no atributo `data-msg`.
- `img/foto-*.webp`: fotos humanizadas geradas com IA, com a tela real da plataforma no monitor/tablet.
- `img/foto-hero-{800,1400,2000}.webp`: foto do hero em três tamanhos (`srcset`).
- `img/fachada-*.webp`: antes/depois real do Vão / Fachada. `img/croqui-inteiro.webp` e `img/croqui-render.webp`: o par do Croqui Render.
- `img/prints/`: prints reais do manual e os pôsteres dos vídeos.
- `video/{lip,catalogos,equalizador,croqui,fachada}.mp4`: vídeos curtos em loop (sem áudio), gravados na plataforma real em 01/12/2026, com nome da empresa e do usuário trocados na tela. As versões `-m.mp4` são quadradas, para o celular (até 620 px); o `js/main.js` escolhe a versão e só carrega o vídeo quando ele aparece.
- `assets/fonts/*.woff2`: Roboto em subconjunto latino.

## Rodar localmente
`python -m http.server 8000` dentro desta pasta e abrir http://localhost:8000.

## Antes de publicar
- A página tem `<meta name="robots" content="noindex, nofollow">` por estar em aprovação. Remova ao publicar no domínio final.
- Troque `og:image` por URL absoluta e inclua `og:url` e `link rel="canonical"` com a URL definitiva.
- O chat da seção Agentes IA é ilustrativo (a conta de teste não tem o módulo). Substituir por print real quando houver.

## Versão de 02/12/2026
- Hero com mosaico de pessoas e seis botões, um para cada ferramenta.
- Seis seções de ferramenta (Catálogos, L.I.P, Croqui Render, Vão / Fachada, Agentes IA, Equalizador), cada uma com vídeo gravado na plataforma.
- Menu "Ferramentas" no topo, aviso e preferências de cookies (guardados no navegador em `eg-cookies`; o evento `eg:consent` avisa scripts de medição) e links de documentos para `em-construcao.html`.
- Rodapé com o logo da Esquadgroup.
