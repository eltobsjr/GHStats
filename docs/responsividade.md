# Estudo de responsividade do GHStats

Data: 07/12/2026. Escopo: os cards (SVG), os ícones, o site e o laboratório de README.

## Como cada parte se adapta

| Parte | Mecanismo | Resultado |
|---|---|---|
| Cards | Todos têm `viewBox` com 495 de largura e `width`/`height` iguais ao `viewBox`. Em um `<img width="49%">` ou `width="100%"` o navegador escala o SVG inteiro. | Nenhum card precisa de media query; layouts de 320 px a 1920 px mantêm a proporção. |
| Tech Stack em grade | A altura é calculada pelo número de linhas (`cols` 1 a 8). | Cresce em altura, nunca em largura. |
| Tech Stack em carrossel | A fila é definida uma vez em `<defs>` e repetida com `<use>`; a animação anda exatamente uma sequência. | Loop sem emenda, em qualquer largura. |
| Ícones | Pixel art 16×16, 1 `<rect>` por pixel, `shape-rendering: crispEdges`. | Ficam nítidos em qualquer escala inteira. |
| Site | Grid fluido (`auto-fill/minmax`), `min-width: 0` nos filhos, breakpoints em 900 e 820 px. | Sem rolagem lateral de 320 a 1920 px. |
| Laboratório | Em telas largas: prateleira + área do README. Em telas estreitas: prateleira horizontal, linhas viram coluna. | Funciona com mouse, teclado e toque. |

## O que foi medido

- **Site, 6 larguras** (320, 375, 768, 1024, 1280, 1920 px): `scrollWidth == clientWidth` em todas e nenhum botão com altura menor que 30 px.
- **Cards, 12 endpoints × 8 temas** (`tests/responsive.test.js`): largura 495, `width`/`height` iguais ao `viewBox`.
- **Treemap `shape=tall`** tem a mesma altura do RPG nos 8 temas (as duas colunas do perfil ficam iguais).
- **Tech Stack com 1 e 120 ícones**, em grade, com rótulos e em carrossel.
- **Ícones**: os 732 cabem em 16×16 e só usam cores da própria paleta.
- **Laboratório com navegador automatizado** (Playwright, no site publicado):
  - Mouse: arrastar um card para a área vazia, para baixo de outro e para a lateral de outro (dois lado a lado).
  - Teclado: foco no card, `Tab` até "Mover para cima", `Enter`.
  - Clique e toque simples adicionam o card.
  - Celular emulado (375 px, toque): adicionar, editar tecnologias com busca, botões de mover sempre visíveis, sem rolagem lateral.

## Furos encontrados e como foram resolvidos

| Furo | Causa | Solução |
|---|---|---|
| Nome de exibição longo passava por cima do título do card Stats (pixel, gameboy, papel e cyberpunk) | O texto não era limitado | `fitName` em `lib/endpoint.js` corta em 16 caracteres; teste cobre. |
| Arrastar não funciona no celular | O arrastar nativo do HTML5 não dispara no toque | Arrastar por Pointer Events para mouse e caneta; no toque, toque simples adiciona e há botões ↑ ↓ ← →. |
| README do GitHub só aceita imagem e HTML limitado | Sem CSS, sem colunas | O código gerado usa `<p align="center">` e duas imagens com `width="49%"`. |
| Cota da API do GitHub | Prévias gastariam requisições | Sem usuário válido o laboratório usa `?demo=1`; com usuário, só consulta após 700 ms parado. |
| Cache de imagens do GitHub (camo) | O GitHub guarda a imagem por horas | Aviso no laboratório. |
| Leitor com GitHub claro | Todos os temas são escuros, exceto Papel | Opção que gera `<picture>` com `prefers-color-scheme: light` apontando para o tema Papel. |
| Limite de 12 funções da Vercel | Plano gratuito | `/api/stack` é roteado para `api/langs`; teste limita a 12. |
| Pasta `dist/` do workflow da cobrinha não era gravável | O container da Action cria como root | O SVG 16-bit é gravado em `out/`. |

## Limites conhecidos

- Em telas estreitas o laboratório empilha dois cards lado a lado, mas o código gerado continua com 49% cada (no GitHub móvel as duas imagens ficam pequenas).
- Arrastar com o dedo não existe; o toque simples cobre o caso.
- Os 398 ícones do lote 2 que não foram refeitos são monogramas e selos na cor da marca.
