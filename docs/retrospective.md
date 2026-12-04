# Retrospective: Inline Code Creator

This is an honest account of how the project's early claims compared with what actually happened. I wrote it for either new contributors or anyone who is coming to check out this project.

## 1. What held and what didn't

"Held" means something could have shown the claim wrong and didn't. A claim that nothing tested is marked open.

| Claim (where it was made) | What could have shown it wrong | Evidence | Verdict |
|---|---|---|---|
| Python can run locally and offline inside an Electron app (MVP plan, design §6) | Pyodide failing to load offline, or from a production build | `print("hello")` ran with Wi-Fi off in development and in the production build, and the demo walked the full flow offline. | **Held** |
| Install size and startup time are acceptable (design §7) | Measuring past the thresholds set in the MVP plan (10 seconds cold start, 250 MB install) | 404.2 MB size with an adequate start time | The size was a bit larger than planned escaping the 250MB goal but still within reasonable range. The start time has never been longer on my end or anyone else I have tested it with |
| Runaway code can be stopped without freezing the app or losing the notes (design §7) | An infinite loop still freezing the window after the fix | In Milestone 1 an infinite loop froze the window, as expected and as documented. After Python moved to a Web Worker with a 10-second limit, `while True: pass` left the window responsive and ended with a "Stopped" message. | **Held** |
| The code cell is hard front-end work (design §7) | The cell turning out much easier or harder than expected | A CodeMirror editor supplied syntax colors, auto-indent, and bracket handling out of the box. Auto-grow and collapse were small additions.  | **Held.** 
| A new user can insert and run a cell unaided in under 30 seconds (MVP plan, usability claim) | A tester getting stuck or taking much longer | During the demo others saw the code run and tested it briefly but I have not tested it with current intro students. | **Open** |
| A standalone app is needed instead of a Google Docs add-on (design §6) | The add-on spike turning out workable | The spike showed that custom controls in a Docs add-on are limited to a sidebar or dialog, so the collapse control couldn't sit beside its code. Nobody has tested whether students will leave Google Docs for a separate app. | **Held on feasibility. The adoption question is open.** |
| The need is real: code blends into prose in general-purpose docs, and notes get buried in code files (proposal, design §1) | Interview or sources contradicting it | One interview with an intro-course student plus outside sources. No student has used the build for real study. | **Open** |

## 2. What the MVP validated, and what it didn't

**It validated:**
- The technical core. Python runs on the student's machine with no server and no internet, and the output appears on the same page as the code.
- The failure story for code that never finishes. Running Python in a worker lets the app stop it and keep going.
- That the run logic can be tested automatically (`npm test`), so a contributor can tell whether a change broke it.
- Coverage beyond the standard library, and platforms other than Windows.

**It did not validate yet:**
- That a new user can use it without help, within the 30-second target. 
- That a user can make a code cell and take notes outside of it.
- That a user can save their notes and code for later.

## 3. What I'd do differently

**Process**
- **Plan hours against capacity before labeling work as committed.** The Milestone 2 estimate was roughly double the available hours, which the plan caught. Splitting the board into `committed` and `stretch` made the cut visible instead of silent. Next time: size every issue first, then add up the hours before committing to a date.
- **Test a feature twice before trusting it.** React's development mode runs effects twice, which exposed two simultaneous runs sharing one output stream. Next time: build the run queue first, and test any async feature with deliberate double invocation.

**Product**
- **Test the core logic from the first slice.** The run logic lived inside the worker, where a test couldn't reach it, and had to be extracted later. Next time: put core logic in a plain function from the start and write one test beside it.
- **Put the app in front of a real student early.** Everything about the need is still from earlier interviews. Next time I would schedule a usability session as soon as Run works, even if the cell is a plain text area.
- **Decide the failure behavior before the feature.** An infinite loop was a known beginner mistake, and it froze the whole app in Milestone 1. It was documented honestly, but the worker design could have come first, since the design doc had already listed the risk.

## 4. Where the project goes next

The roadmap is in `docs/roadmap.md`, and it labels each item as committed, stretch, next, or a dream. The honest summary:

- **The foundation supports** a run engine that works offline, a tested way to execute code, and a cell with a real code editor.
- **First places for a joiner to help:** add sample Python snippets to the compatibility set, improve the cell, and add automated checks for the worker and the window.
- **Not built:** The notes portion of the project is not yet ready but is the next stage to be executed. Alongside this the final planned slice is the ability to save work for later.

## Where the evidence lives

- Plan and claims: `docs/mvp-plan.md`, `docs/design.md`
- What doesn't work: `docs/known-issues.md`
- How it works: `docs/architecture.md`