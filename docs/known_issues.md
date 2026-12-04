# Known Issues

What doesn't work yet in Inline Code Creator, when it bites, and what to do about it. This list covers the Milestone 1 build. Each entry says what happens, when it shows up, any workaround, and where it is tracked.

## Throwaway corners (Milestone 1 scaffolding)

These are shortcuts taken on purpose to get a working slice. They are not the intended design.

| What happens | When it bites | Workaround | Planned fix |
|---|---|---|---|
| **Nothing is saved.** Closing the app loses the code. | Any time you close or restart the app. | Copy your code somewhere before closing. | Save and reopen (Milestone 4, issue #44). The save and load IPC channels exist but return "not implemented." |
| **There is one code cell with no notes.** | You need to write notes with your code | Keep notes elsewhere | Prose cell and formatting, issue #34 |

## Deliberate cuts

Left out of Milestone 1 on purpose. See `docs/roadmap.md` for where each one is headed.

| What's missing | Detail |
|---|---|
| **Python packages beyond the standard library** | Importing something like `numpy` fails with an error. Only the standard library is bundled. |
| **`input()`** | Reading typed input from the cell does not work. |

## Expected behavior that can look like a bug

- **The first Run after launch takes a few seconds** while Python loads. Later runs are fast.
- **A `SharedArrayBuffer` warning in DevTools.** It comes from Node's own startup code in development and does not affect the app.

## Reporting a new issue

Please open a Bug Report issue with what you did, what you expected, what happened instead, and your operating system. Steps to reproduce help most.