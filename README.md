# OS Reviewer: Applied Operating System (Modules 1–6)

A beginner-friendly exam reviewer for Applied Operating System. It runs entirely in the browser: no build step, no server code, no accounts.

## What's inside

- **Lessons** for all six modules (Intro to OS, Process Management, Memory Management, Virtual Memory, Mass Storage, Protection & Security), written from zero with analogies, memory tricks, exam traps, and a last-minute review for each.
- **Step-by-step solvers** with a random-problem practice mode:
  - CPU scheduling: FCFS, SJF, Priority (NP/P), SRTF, Round Robin
  - Memory partitions: first/best/worst fit, fragmentation, MVT, compaction
  - Paging and segmentation address translation
  - Page replacement: FIFO, Optimal, LRU, Belady's anomaly
  - Disk scheduling: FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK
- **Flashcards** (about 200), a **quiz** with explanations, a timed **50-item mock exam**, and a **My mistakes** list.
- Works on laptops and phones, in light and dark mode. Progress is saved in the browser (localStorage).

## Run locally

Open `index.html` in a browser. Or serve the folder with any static server, for example:

```
npx serve .
```

## Deploy free on Render (static site)

1. Sign in at https://render.com (you can sign in with GitHub).
2. Click **New +** → **Static Site**.
3. Connect your GitHub account if asked, then pick the **app-os-rev** repository.
4. Fill in the settings:
   - **Name:** `app-os-rev` (this becomes part of the URL)
   - **Branch:** `main`
   - **Root Directory:** leave empty
   - **Build Command:** leave empty
   - **Publish Directory:** `.`
5. Click **Create Static Site** (static sites are free). After the first deploy finishes, the site is live at `https://app-os-rev.onrender.com` (or a similar URL shown at the top of the page).

Every `git push` to `main` redeploys the site automatically.

## Project structure

```
index.html        page shell and navigation
css/style.css     all styles (responsive, light/dark)
js/solvers.js     algorithms (pure functions, testable with Node)
js/content.js     lesson text for Modules 1–6
js/questions.js   flashcards and quiz bank
js/app.js         router, solver pages, flashcards, quiz and mock exam
```
