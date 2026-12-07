# GHStats

Cards SVG com estatísticas do GitHub para usar no seu README. O projeto inclui 13 endpoints de cards, 321 ícones de tecnologias em pixel art e dois mostruários interativos do redesign.

## Uso

Troque `SEU_USERNAME` pelo seu usuário do GitHub. Para usar a paleta 16-bit Azul, passe `theme=pixel`.

```markdown
![Estatísticas do GitHub](https://gh-stats-ruddy.vercel.app/api/stats?user=SEU_USERNAME&theme=pixel)
```

## Temas

| Família | Valores de `theme` |
|---|---|
| Temas clássicos | `dark`, `light`, `dracula`, `radical`, `tokyonight` |
| Temas em pixel art | `pixel` (16-bit Azul), `gameboy`, `arcade` |
| Outros temas do redesign | `cyberpunk`, `oficina`, `synthwave`, `floresta`, `papel` |

Os endpoints de estatísticas usam a paleta selecionada. O mostruário exibe composições próprias por tema, com 19 cards e variações em cada uma das oito abas. O Tech Stack tem renderização específica nesses oito temas.

## Mostruários

Abra os arquivos HTML em um navegador a partir de um clone do repositório.

- [Proposta visual](proposta-visual.html) — comparações dos cards, dez personagens animados em cenários próprios, party com quatro integrantes, ficha com radar e galeria de ícones.
- [Proposta por tema](proposta-temas.html) — oito abas com 19 cards e variações em cada tema, além da galeria de ícones que segue a aba selecionada.
- [Prévia dos endpoints](preview.html) — saída dos cards SVG com dados fictícios.

Os mostruários usam dados fictícios. No desenho de Linguagens, há rosca, barras, faixa de 100%, waffle e treemap. O endpoint `/api/langs` atual publica a rosca. A party, a ficha e os novos sprites com três segundos entre ações estão no mostruário, enquanto `/api/rpg` publica o avatar individual com nível e XP.

> Os exemplos abaixo apontam para o domínio de produção. A disponibilidade das páginas e rotas novas depende do deploy do commit correspondente na Vercel.

---

## Cards

### Top Linguagens — Gráfico de Distribuição
Donut chart com distribuição percentual das linguagens mais usadas.

![Langs](https://gh-stats-ruddy.vercel.app/api/langs?user=eltobsjr&theme=dark)

```markdown
![Langs](https://gh-stats-ruddy.vercel.app/api/langs?user=SEU_USERNAME&theme=dark)
```

---

### Stats Gerais
![Stats](https://gh-stats-ruddy.vercel.app/api/stats?user=eltobsjr&theme=dark)

```markdown
![Stats](https://gh-stats-ruddy.vercel.app/api/stats?user=SEU_USERNAME&theme=dark)
```

---

### Top Repositórios
![Repos](https://gh-stats-ruddy.vercel.app/api/repos?user=eltobsjr&theme=dark)

```markdown
![Repos](https://gh-stats-ruddy.vercel.app/api/repos?user=SEU_USERNAME&theme=dark)
```

---

### Heatmap de Contribuições
![Heatmap](https://gh-stats-ruddy.vercel.app/api/heatmap?user=eltobsjr&theme=dark)

```markdown
![Heatmap](https://gh-stats-ruddy.vercel.app/api/heatmap?user=SEU_USERNAME&theme=dark)
```

---

### Streak de Commits
> Requer `GITHUB_TOKEN`

![Streak](https://gh-stats-ruddy.vercel.app/api/streak?user=eltobsjr&theme=dark)

```markdown
![Streak](https://gh-stats-ruddy.vercel.app/api/streak?user=SEU_USERNAME&theme=dark)
```

---

### Horários de Código
> Requer `GITHUB_TOKEN`

![Hours](https://gh-stats-ruddy.vercel.app/api/hours?user=eltobsjr&theme=dark)

```markdown
![Hours](https://gh-stats-ruddy.vercel.app/api/hours?user=SEU_USERNAME&theme=dark)
```

---

### Mood dos Commits
![Mood](https://gh-stats-ruddy.vercel.app/api/mood?user=eltobsjr&theme=dark)

```markdown
![Mood](https://gh-stats-ruddy.vercel.app/api/mood?user=SEU_USERNAME&theme=dark)
```

---

### Developer DNA
![DNA](https://gh-stats-ruddy.vercel.app/api/dna?user=eltobsjr&theme=dark)

```markdown
![DNA](https://gh-stats-ruddy.vercel.app/api/dna?user=SEU_USERNAME&theme=dark)
```

---

### Coding RPG
![RPG](https://gh-stats-ruddy.vercel.app/api/rpg?user=eltobsjr&theme=dark)

```markdown
![RPG](https://gh-stats-ruddy.vercel.app/api/rpg?user=SEU_USERNAME&theme=dark)
```

---

### Night Owl Stats
> Requer `GITHUB_TOKEN`

![Night Owl](https://gh-stats-ruddy.vercel.app/api/nocturnal?user=eltobsjr&theme=dark)

```markdown
![Night Owl](https://gh-stats-ruddy.vercel.app/api/nocturnal?user=SEU_USERNAME&theme=dark)
```

---

### Project Graveyard
![Graveyard](https://gh-stats-ruddy.vercel.app/api/graveyard?user=eltobsjr&theme=dark)

```markdown
![Graveyard](https://gh-stats-ruddy.vercel.app/api/graveyard?user=SEU_USERNAME&theme=dark)
```

---

### Activity — Gráfico de Linha
> Requer `GITHUB_TOKEN`

Contribuições dos últimos 12 meses como gráfico de área.

![Activity](https://gh-stats-ruddy.vercel.app/api/activity?user=eltobsjr&theme=dark)

```markdown
![Activity](https://gh-stats-ruddy.vercel.app/api/activity?user=SEU_USERNAME&theme=dark)
```

---

### Tech Stack

Grade SVG de tecnologias com **321 ícones embutidos**. Os ícones ficam no próprio card, sem requisições a um CDN para carregá-los.

```md
![Tech Stack](https://gh-stats-ruddy.vercel.app/api/stack?user=SEU_USERNAME&items=java,spring,python&theme=pixel&labels=1&cols=8)
```

Sem `items`, o card usa as linguagens principais dos seus repositórios próprios. Use `labels=1` para mostrar rótulos, `cols` de 1 a 8 para ajustar a grade e `title` para definir o título. O card aceita `pixel` (padrão), `gameboy`, `arcade`, `cyberpunk`, `oficina`, `synthwave`, `floresta` e `papel`.

Exemplos de chaves. Para navegar pelas 321 tecnologias, consulte a galeria no [mostruário visual](proposta-visual.html#icones) ou a [lista de ícones no código](design/gen/icons).

- Linguagens — `java`, `c`, `cplusplus`, `csharp`, `python`, `javascript`, `typescript`, `go`, `rust`, `swift`, `kotlin`, `dart`, `php`, `ruby`, `bash`, `lua`, `haskell`, `elixir`, `html5`, `css3`.
- Frameworks e bibliotecas — `spring`, `react`, `nextjs`, `angular`, `vue`, `svelte`, `nodejs`, `flutter`, `django`, `tailwind`.
- Dados e infraestrutura — `postgresql`, `mysql`, `mongodb`, `redis`, `docker`, `kubernetes`, `aws`, `firebase`, `git`, `github`, `linux`.
- Hardware e ferramentas — `arduino`, `raspberrypi`, `vscode`, `figma`, `neovim`.

## Parâmetros

| Parâmetro | Obrigatório | Exemplo |
|---|---|---|
| `user` | Sim | `?user=eltobsjr` |
| `theme` | Não | `&theme=dracula` |

## Desenvolvimento

Use Node.js 24 para reproduzir o runtime configurado na Vercel.

```sh
npm ci
npm test -- --runInBand
node preview.js
node design/gen/build.js
node design/gen/page.js
node design/gen/themes-page.js
```

`preview.js` gera a prévia dos endpoints. `design/gen/build.js` gera as folhas de sprites para o mostruário com o núcleo Codixel incluso no projeto, e os dois últimos comandos regeneram os HTMLs a partir do código e dos sprites.

No deploy, a Vercel publica a prévia em `/` e os mostruários em `/proposta-visual.html` e `/proposta-temas.html`. Configure `GITHUB_TOKEN` como variável de ambiente do projeto para os cards que consultam dados de contribuição autenticados.
