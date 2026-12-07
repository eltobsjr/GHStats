# GHStats

Cards em pixel art para o README do seu perfil do GitHub: um personagem de programador que sobe de nível com o seu código, gráficos de linguagens, atividade, carrossel de tecnologias e 8 temas. Cada card é uma imagem SVG; é só colar no README.

**Site e laboratório (monte o seu README arrastando os cards): https://gh-stats-ruddy.vercel.app**

## Uso rápido

Troque `SEU_USUARIO` pelo seu usuário do GitHub.

```markdown
![Coding RPG](https://gh-stats-ruddy.vercel.app/api/rpg?user=SEU_USUARIO&theme=pixel)
```

Lado a lado (o GitHub não tem colunas, então use duas imagens de 49%):

```html
<p align="center">
  <img src="https://gh-stats-ruddy.vercel.app/api/rpg?user=SEU_USUARIO&theme=pixel" width="49%" alt="Coding RPG" />
  <img src="https://gh-stats-ruddy.vercel.app/api/langs?user=SEU_USUARIO&type=treemap&shape=tall&theme=pixel" width="49%" alt="Linguagens" />
</p>
```

## Endpoints

| Endpoint | O que mostra |
|---|---|
| `/api/rpg` | Coding RPG: personagem animado da sua linguagem principal, classe, nível e XP. `view=party` (4 personagens na fogueira) e `view=sheet` (ficha com radar) |
| `/api/langs` | Linguagens. `type=donut` (padrão), `bars`, `stack`, `waffle`, `treemap`; `shape=tall` deixa o treemap com a mesma altura do RPG |
| `/api/stack` | Tech Stack: ícones de tecnologias. `items=java,python`, `marquee=1` (carrossel infinito), `labels=1`, `cols=1..8`, `title` |
| `/api/stats` | Estrelas, commits, seguidores e repositórios |
| `/api/repos` | Top repositórios |
| `/api/streak` | Sequência de dias com contribuição |
| `/api/heatmap` | Heatmap de contribuições |
| `/api/activity` | Últimos 12 meses |
| `/api/hours` | Horários em que você programa |
| `/api/nocturnal` | Night Owl |
| `/api/mood` | Commit Mood |
| `/api/dna` | Developer DNA |
| `/api/graveyard` | Project Graveyard |

## Parâmetros comuns

| Parâmetro | Valores |
|---|---|
| `user` | usuário do GitHub (obrigatório) |
| `theme` | `pixel` (16-bit, padrão), `gameboy`, `arcade`, `cyberpunk`, `oficina`, `synthwave`, `floresta`, `papel` |
| `demo=1` | usa dados de exemplo e não consulta o GitHub (ótimo para prévias, não gasta a cota da API) |

Os nomes de tema antigos (`dark`, `light`, `dracula`, `radical`, `tokyonight`) continuam funcionando e apontam para o tema `pixel`, para não quebrar READMEs que já usam a ferramenta.

Todos os cards têm 495 px de largura (`viewBox`), então se ajustam a qualquer `width` no README.

## Tech Stack: 732 ícones

Ícones em pixel art 16×16 desenhados dentro da ferramenta (nada de CDN), cobrindo todo o catálogo do [devicon](https://devicon.dev). Os 321 primeiros foram desenhados à mão; os demais são monogramas e selos na cor da marca e podem ganhar símbolos próprios com o tempo. Nomes alternativos do devicon (por exemplo `tailwindcss`) funcionam como apelido.

```markdown
![Tech Stack](https://gh-stats-ruddy.vercel.app/api/stack?user=SEU_USUARIO&items=java,spring,python,react,docker&marquee=1&theme=pixel)
```

Para ver todos e copiar a chave, use a busca do [site](https://gh-stats-ruddy.vercel.app/#icones). Sem `items`, o card usa as linguagens dos seus repositórios.

## Mostruários

- [Todos os cards em todos os temas](https://gh-stats-ruddy.vercel.app/proposta-temas.html): uma aba por tema, 19 cards cada.
- [Proposta visual](https://gh-stats-ruddy.vercel.app/proposta-visual.html): personagens, party, ficha com radar e galeria de ícones.

## Responsividade

O estudo, as medições e os furos corrigidos estão em [docs/responsividade.md](docs/responsividade.md).

## Estrutura do repositório

```
api/            12 funções da Vercel (o plano gratuito aceita no máximo 12), cada uma delega para lib/endpoint.js
lib/            motor: endpoint, cards, temas, dados do GitHub (lib/data), modo demo, party/RPG
design/gen/     geradores de pixel art: temas, ícones (icons/), personagens (chars/), UI 16-bit
design/vendor/  núcleo Codixel incluído no projeto
design/assets/  arte de apoio (cobrinha 16-bit)
docs/           estudo de responsividade
site/           site estático da Vercel (landing, laboratório, mostruários)
scripts/        gerador de site/data.json
tests/          testes (Jest)
```

Arquivos pessoais ficam em `arquivos-locais/` (ignorado pelo Git).

## Desenvolvimento

Use Node.js 24 (mesmo runtime da Vercel).

```sh
npm ci
npm test              # 16 suítes
npm run showcases     # regera sprites e os mostruários em site/
npm run site          # regera site/data.json (catálogo de cards e ícones)
```

No deploy, a Vercel roda `node scripts/site-data.js` e publica a pasta `site/`. Configure `GITHUB_TOKEN` nas variáveis do projeto para aumentar a cota da API do GitHub.

### Cobrinha 16-bit no perfil

`design/gen/snake16.js` converte o SVG do [Platane/snk](https://github.com/Platane/snk) para o visual 16-bit: `node design/gen/snake16.js original.svg saida.svg`. O workflow do repositório de perfil faz isso a cada 5 horas.
