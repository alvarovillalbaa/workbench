# Contributing to Workbench

Read [the evidence model](public/model.mjs) and [the trial guide](docs/first-session.md). Keep the interface in Spanish. Use one branch per change, explain the observable result and include a regression test. Keep step IDs and the meaning of historical exports stable. Distinguish calculations from measurements. Use synthetic data and original diagrams. Private drawings, captures, cloud keys and exports do not belong in Git.

From a new checkout use Python 3.11+ and Node 24+. The browser test requires Playwright and a local Chromium executable. Reuse an existing installation with `CHROMIUM` or install its browser in a development environment.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install playwright==1.55.0
node --test tests/*.test.mjs
python3 build.py
python3 tests/browser.py
git diff --check
```

Review 320 and 390 px layouts, keyboard navigation, offline reload and export in a temporary profile. If changing a private reference, verify the revision, update its session and document any uncertain dimension. Avoid adding external scripts or dependencies without a license review. The maintainer reviews changes before integration.
