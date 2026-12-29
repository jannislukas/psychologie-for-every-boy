# Psychologie for Every Boy

[Deutsche Version](README.de.md)

An open-source self-reflection tool for people who struggle with people-pleasing, weak boundaries and unspoken expectations, often called "Nice Guy Syndrome". It helps you notice your patterns, choose what you want to change and practise it in small steps at your own pace.

![The start screen of the app](docs/screenshot.png)

> **Status: early prototype (0.1.0).** The app runs, but its content has **not yet been reviewed by psychology professionals** and its effect has not been studied. It is meant for adults. It does not diagnose anything and does not replace therapy.

## Why

General self-help advice such as "just say no" rarely fits a real situation. This project aims to close the gap between general advice and something you can apply to your own life, while you keep control over every choice.

## What it does today

- **Reflection:** 15 everyday statements across five patterns. You can skip any of them.
- **Your choice:** the app sorts the patterns by your answers. You pick the focus, the values that matter to you and the pace.
- **Personal roadmap:** each pattern has four steps: notice, understand, prepare, try. Every step says why it is there.
- **Progress:** notes, optional steps and short look-backs. There are no streaks, points or scores.
- **Safety first:** if saying no to someone could be risky, the plan contains only steps you do on your own, and support services are one click away on every screen.
- **Private:** no account, no server, no tracking. Entries stay on the device and are saved only if you turn that on.
- **Languages:** German and English.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install.

```sh
npm start   # then open http://localhost:4173
npm test
```

The app is plain HTML, CSS and JavaScript, so GitHub Pages can host the repository as it is.

## Project structure

| Path | Contents |
| --- | --- |
| `src/core/` | Logic without a user interface: patterns, roadmap, saved state |
| `src/content/` | All wording, one file per language |
| `src/app.js` | User interface |
| `test/` | Automated tests |
| `docs/` | [Concept](docs/concept.md), [evidence](docs/evidence.md), [safety and limits](docs/safety.md), [project plan](docs/plan.md) |

## Contribute

Feedback from psychology professionals is the most useful contribution right now. See [CONTRIBUTING.md](CONTRIBUTING.md); you do not need to write code.

## License

[MIT](LICENSE)
