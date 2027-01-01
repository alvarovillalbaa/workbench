# Workbench

Learn from physical mock-ups, pause a build and put it back together using your own evidence. Workbench is a Spanish-language notebook that runs in a browser. The guided examples use cardboard and paper. You need no account, camera, API key or hardware kit.

[Manual en español](README.es.md) · [First sessions](docs/first-session.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

## Try a two-piece assembly

From the repository root with Python 3, run

```sh
python3 -m http.server 4182 --bind 127.0.0.1 --directory public
```

Open the [interactive simulation](http://127.0.0.1:4182/demo.html). You recorded the stand first and the screen second. The screen needs the stand. Select **Falta la pieza** to report a missing part. The assembly button becomes unavailable. Select **Ya la encontré**, then **Confirmar montaje** twice. **Deshacer** undoes a confirmation. This example uses the same dependency rules as the notebook. Reload to reset the example. It never opens your saved projects.

![A synthetic stand is required before the panel. Reporting a missing stand stops the sequence.](docs/assembly.svg)

Open the [notebook](http://127.0.0.1:4182/). Choose **Desk Panel** and expand **Primera sesión de mesa**. On a disposable test profile enter 48 mm for the 50 mm scale check, then correct it to 50. Try **Explorar** at 30°. A 60 mm vertical card projects 30 mm horizontally at that angle. Record your actual observation separately. Use **Exportar** to save the current notebook. Only use synthetic records in examples.

## Five ways to use it

| Project | Question | Keep as evidence |
| --- | --- | --- |
| Desk Panel | Can I read the corners and move a cable at three tilts? | Projection, angle and before/after photos |
| Modular Camera | Does my hand cover the lens window or indicator? | A repeatable grip test and an interference note |
| Expressive Biped | What changes when the same clip moves away from the pivot? | Lever arm in mm and a separate prediction |
| Mirror Clip | Which corner leaves room to remove the card? | Marked clearance on a cardboard frame |
| Banco libre | How do I replace a cover with a support underneath? | Part inventory, correction history and a prerequisite |

## Data flow

```mermaid
flowchart LR
    Guide[Project and pinned trial] --> Editor[Step draft]
    Photo[Optional reviewed photo] --> Editor
    Editor --> Book[Versioned project in IndexedDB]
    Lab[Prediction and measurement] --> Book
    Book --> Order[Prerequisites and manual confirmation]
    Order --> Book
    Book --> Export[Local workbench.v1 JSON]
```

The service worker caches the interface. Project data stays in browser storage for its origin. Keep the same host and port. The optional camera bridge only handles a correlated request. A separate application can review a JSON file that you explicitly share. A note or image cannot establish that a component is installed correctly.

## Development

Use Node 24 or later and Python 3.11+. The standalone build uses esbuild 0.28.2, from `ESBUILD` or via npx on first use. The [CI workflow](.github/workflows/check.yml) tests the model and a real browser with synthetic inputs. See [CONTRIBUTING](CONTRIBUTING.md) for a clean test environment.

```sh
node --test tests/*.test.mjs
python3 build.py
```

The generated file is `dist/workbench.html`. The two-piece web demo is separate. Desktop and mobile browsers need JavaScript, IndexedDB and structured cloning. Browser storage can be evicted. JSON is readable and currently serves as an evidence report only. The app cannot reimport it. Export before changing environments.

## Roadmap and rights

1. Validate readability and repeatability of each first session with inert materials. Physical trials are pending.
2. Add a transactional import preview with dependency checks and recovery from incomplete reports.
3. Validate larger notebooks, storage pressure and assistive navigation on mobile WebKit.

[MIT](LICENSE) is proposed for this private review. The [Wearables Kit notice](LICENSE.wearables-kit) remains in force for the bridge. Linked source designs and templates belong to separate private repositories and are not included or licensed here. The free bench and interactive demo have no dependency on those repositories. Before public distribution, review all historical references and rights to the project-specific guides.
