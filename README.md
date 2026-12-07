# GHStats

Cards SVG com estatísticas do GitHub para usar no seu README. Basta copiar a URL com o seu username.

## Uso

```markdown
![Card](https://gh-stats-ruddy.vercel.app/api/stats?user=SEU_USERNAME&theme=dark)
```

**Temas disponíveis:** `dark` · `light` · `dracula` · `radical` · `tokyonight`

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

```md
![Tech Stack](https://gh-stats-ruddy.vercel.app/api/stack?user=SEU_USERNAME&items=java,spring,python&theme=pixel&labels=1&cols=8)
```

Sem `items`, o card usa as linguagens principais dos seus repositórios próprios. Use `labels=1` para mostrar rótulos, `cols` de 1 a 8 para ajustar a grade e `title` para definir o título. O card aceita `pixel` (padrão), `gameboy`, `arcade`, `cyberpunk`, `oficina`, `synthwave`, `floresta` e `papel`.

Chaves disponíveis

- Linguagens — `java`, `c`, `cplusplus`, `csharp`, `python`, `javascript`, `typescript`, `go`, `rust`, `swift`, `kotlin`, `dart`, `php`, `ruby`, `bash`, `lua`, `haskell`, `elixir`, `html5`, `css3`.
- Frameworks e bibliotecas — `spring`, `react`, `nextjs`, `angular`, `vue`, `svelte`, `nodejs`, `flutter`, `django`, `tailwind`.
- Dados e infraestrutura — `postgresql`, `mysql`, `mongodb`, `redis`, `docker`, `kubernetes`, `aws`, `firebase`, `git`, `github`, `linux`.
- Hardware e ferramentas — `arduino`, `raspberrypi`, `vscode`, `figma`, `neovim`.

## Parâmetros

| Parâmetro | Obrigatório | Exemplo |
|---|---|---|
| `user` | Sim | `?user=eltobsjr` |
| `theme` | Não | `&theme=dracula` |
