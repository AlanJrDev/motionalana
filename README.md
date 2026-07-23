# Alan × Alana — Experiência React

Site interativo de aniversário (Brasília ⇄ Pernambuco), portado do **Open Design** (HTML monolítico) para **React + Vite + GSAP**.

## Stack

| Camada | Tecnologia |
|--------|------------|
| UI | React 19 |
| Build | Vite 6 |
| Animação | GSAP 3.12 |
| Estilos | CSS global (design tokens + cenas) |

O visual, as 12 cenas, assets de mídia e o motor de interações do `index.html` original foram preservados.

## Estrutura

```
├── index.html              # entry Vite
├── index.open-design.html  # backup do HTML original do Open Design
├── public/                 # mídia (imagens, vídeos, áudio)
├── src/
│   ├── main.jsx            # bootstrap React
│   ├── App.jsx             # markup das cenas (JSX)
│   ├── experience.js       # motor imperativo (nav, timeline, mapa, etc.)
│   └── styles.css          # design system + layout das cenas
└── package.json
```

## Comandos

```bash
cd "C:\Users\Ala\AppData\Roaming\Open Design\namespaces\release-stable-win\data\projects\2e3f5c57-6bcb-4be9-99a2-3d365cb57941"

# instalar (já feito se você rodou npm install)
npm install

# desenvolvimento — http://localhost:5173
npm run dev

# build de produção → pasta dist/
npm run build

# prévia do build
npm run preview
```

## Verificação

1. `npm run build` deve concluir sem erros.
2. `npm run dev` → abrir o coração na intro → navegar com ↓ / ↑ / espaço / scroll.
3. Conferir: timeline, polaroids, mapa (km), cartas, cinema, playlist Spotify, contador, constelação, livro, final + chamada.

## Notas

- Assets ficam em `public/` e são servidos na raiz (`/arquivo.mp4`).
- `experience.js` mantém a lógica DOM do original (fidelidade visual/interativa). React monta o markup; o motor liga listeners no `useEffect`.
- Original Open Design: `index.open-design.html`.
