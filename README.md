<p align="center">
  <img src="app/icons/icon-192.png" alt="" width="112">
</p>

<h1 align="center">GH-300 &amp; GH-600 Exam Trainer</h1>

<p align="center">
  <a href="https://github.com/celikgumusdag/gh-300-gh-600-trainer/blob/main/package.json"><img src="docs/badges/version.svg" alt="Version"></a>
  <a href="https://github.com/celikgumusdag/gh-300-gh-600-trainer/blob/main/VERSIONS.md"><img src="docs/badges/version-notes.svg" alt="Version notes"></a>
</p>

<p align="center">
  Find out where you stand before you book the exam.<br>
  Free practice for GitHub Copilot (GH-300) and Agentic AI Developer (GH-600), on phone and tablet. No account, no ads.
</p>

<p align="center">
  <a href="https://celikgumusdag.github.io/gh-300-gh-600-trainer/"><img src="docs/open.svg" alt="Open it" width="180"></a>
</p>

<p align="center">
  <br>
  <a href="https://github.com/celikgumusdag/gh-300-gh-600-trainer/actions/workflows/test.yml"><img src="../../blob/badges/ci.svg?raw=true" alt="CI status"></a>
  <a href="https://github.com/celikgumusdag/gh-300-gh-600-trainer/actions/workflows/deploy.yml"><img src="../../blob/badges/deploy.svg?raw=true" alt="Deploy status"></a>
  <br>
</p>

<p align="center">
  <img src="docs/badges/exams.svg" alt="Exams covered">
  <img src="docs/badges/questions.svg" alt="Number of questions">
</p>

## Screenshots

### Phone

| Overview | Practice | Score report |
| :---: | :---: | :---: |
| <img src="docs/screenshots/overview.png" alt="Readiness bar with the target score, and a deck of domain cards" width="220"> | <img src="docs/screenshots/practice.png" alt="An answered question with a reason under each wrong option" width="220"> | <img src="docs/screenshots/report.png" alt="Score report of a practice exam" width="220"> |

### Tablet

| Notes | Overview in dark mode |
| :---: | :---: |
| <img src="docs/screenshots/tablet-notes.png" alt="Study notes for a domain" width="360"> | <img src="docs/screenshots/tablet-dark.png" alt="The overview of GH-600 in dark mode" width="360"> |

## The trainer

- **Two exams in one app**, each with its own progress.
- **Three full practice exams for each**, spread over the domains like the official weights. Practice never shows their questions.
- **745 questions**: single and "select TWO", drop-down lines, yes/no statements, ordering and case studies. Wrong answers come with a reason.
- **An estimated score.** The real exams use a scaled score, so the trainer never promises a pass.
- **Drills** on commands, options, keys and configuration files.
- **Notes for all 106 objectives** and a glossary of 88 terms.
- **Yours alone.** Progress stays in your browser. It works offline and can be added to the home screen.

### How the questions are made

They are original, written with the help of AI and checked by automated tests for structure, not by an independent expert. These products change quickly, so check anything important against the official documentation. Once a month a workflow compares the official pages behind the questions with the month before and opens an issue when one changed. Found a mistake? [Open an issue](https://github.com/celikgumusdag/gh-300-gh-600-trainer/issues).

## Local development

See [REQUIREMENTS.md](REQUIREMENTS.md) for everything you need.

```bash
git clone https://github.com/celikgumusdag/gh-300-gh-600-trainer.git
cd gh-300-gh-600-trainer
npm ci
npm run dev
```

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Serves the app on http://localhost:8080 |
| `npm test` | Checks questions, exams, scoring and offline files |
| `npm run test:e2e` | Browser tests on phone, tablet and desktop sizes (Playwright; run `npx playwright install chromium` once) |

## Architecture

Plain HTML, CSS and JavaScript modules, without a build step. GitHub Pages serves the `app` folder as it is.

```mermaid
flowchart LR
  data["data<br>questions, notes, terms"] --> engine["engine<br>exams, scoring, review"]
  drills["drills<br>names and commands"] --> engine
  engine --> views["views<br>one file per screen"]
  store["store<br>browser storage"] <--> views
  views --> main["main<br>routing, input"]
```

### Project structure

```text
app/
├── js/data/    # One folder per exam, shared glossary and sources
├── js/views/   # Overview, study, practice, exams, glossary
├── js/         # Exam rules, drawings, storage, routing
├── css/        # Stylesheet
├── fonts/      # Red Hat Display and Text (OFL)
├── icons/      # App icons
└── sw.js       # Offline copy
scripts/        # Local server, badges, freshness check
tests/          # Unit tests, and Playwright in e2e/
```

## Disclaimer

This is an unofficial study aid. It is not affiliated with, endorsed or sponsored by GitHub or Microsoft. GitHub, GitHub Copilot and Microsoft are trademarks of their owners.

All questions are original and written with the help of AI. They are not real exam questions and were not reviewed by an independent expert. The products and exam outlines change often, so answers can go out of date. A good score here does not guarantee that you pass the exam. The app is provided as is, without any warranty.

## Support

<p align="center">Finding this useful? You can support its development.</p>

<p align="center">
  <a href="https://github.com/sponsors/celikgumusdag"><img src="docs/sponsor.svg" alt="Sponsor me" width="180"></a>
</p>
