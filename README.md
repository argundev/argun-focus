<div align="center">

**English** · [Türkçe](README.tr.md)

</div>

<div align="center">

# Argun Focus

**100 free focus tools in your browser: time it, calm down, plan, train your mind.**

[focus.argun.dev](https://focus.argun.dev) · [argun.dev](https://argun.dev)

</div>

---

## Sections

| Section | Count | Examples |
|---|---:|---|
| Time | 17 | Pomodoro, deep work, flow timer, hourglass |
| Calm | 17 | Breathing, candle gazing, focus noise, let it go |
| Plan | 18 | One thing, Eisenhower matrix, eat the frog, brain dump |
| Train | 19 | Schulte table, Stroop test, reaction time, N-back |
| Words | 11 | Zen writer, speed reader, journal prompts |
| Track | 11 | Distraction counter, tab guard, focus streak |
| Play | 7 | Fidget spinner, kaleidoscope, Newton's cradle |

## Highlights

- **Simple and quiet:** No ads and nothing to distract you.
- **Privacy first:** Everything runs in your browser, and your data stays on your device.
- **Two languages:** English and Turkish.
- **Works on phones:** Just as comfortable on a small screen.

## Project structure

```
index.html          Home page
<tool>/index.html   Each tool has its own folder
assets/             Shared styles, helpers and the tool catalog (catalog.js)
legal/              Privacy policy and terms of use
build.mjs           Builds the tool pages and sitemap from the catalog
```

## Run it locally

```bash
node build.mjs            # build the tool pages
python3 -m http.server 8080
```

## Deployment

Served as a static site on `nginx`, using the included Dockerfile.

---

<div align="center">

Made by Argun · [argun.dev](https://argun.dev)

© Argun. All rights reserved.

</div>
