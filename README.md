# Creative Krishna AI – Pro Studio

A modular Adobe Premiere Pro UXP extension concept focused on fast, non-destructive editing workflows through a compact radial tool launcher.

> **Status: Foundation / compatibility research.** This repository does not claim that every planned feature is implemented. Each tool will be marked Working, Prototype, Not Yet Implemented, or Requires External Engine.

## Planned studios

1. AI Mask
2. Color Studio
3. LUT Studio
4. Sequence Studio
5. Matte Studio
6. Effects Studio
7. Audio Studio
8. Export Studio

## Important interaction constraint

The desired gesture is **hold Ctrl + right mouse button**, move toward one of eight radial segments, then release to select. Global mouse interception is not assumed. The implementation must first confirm what the target Premiere Pro UXP version actually permits. If the host API does not support this gesture, the project will use a documented, supported activation mechanism while retaining the radial-wheel interaction.

## Development principles

- Use only documented Premiere Pro UXP APIs.
- Do not fake AI processing or claim unsupported host operations.
- Preview before applying changes wherever possible.
- Prefer non-destructive workflows and provide undo/reset paths.
- Keep the interface compact; avoid a persistent dashboard.
- Clearly label incomplete features and external-engine dependencies.

## Repository structure

```
manifest.json
index.html
src/
  main.js
  radial/
  premiere/
  panels/
  tools/
styles/
docs/
tests/
.github/workflows/
```

The structure will be expanded as host compatibility is verified.

## Development

See [docs/ROADMAP.md](docs/ROADMAP.md) and [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md).

## License

License to be selected before public distribution.
