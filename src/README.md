# Source files

The files in `week01/index.html`, `week02/index.html`, `week03/index.html`, `week05/index.html`, `week06/index.html` and `week07/index.html` are
**built** files. Each is about 2.2 to 2.5 MB because the MathJax library is embedded inside it. Do not edit those
directly. Edit the sources here and rebuild.

## Files

| File | What it is |
|---|---|
| `matrix-lab.html` | Week 2 source. One file: style block, markup, then all the JavaScript. |
| `w1-body.html` | Week 1 markup only, from the `<div class="clock">` navigation to the closing `</div>`. |
| `w1-app.js` | Week 1 station JavaScript. Goes inside the shared IIFE. |
| `w3-body.html` | Week 3 markup only, in the same form as `w1-body.html`. |
| `w3-app.js` | Week 3 station JavaScript. The maths (fractions, determinants, cofactors, adjoint, inverse) sits at the top, separate from the display code. |
| `assemble-week03.py` | Joins the Week 2 style block, the shared navigation code, `w3-body.html` and `w3-app.js` into `det-lab.html`. |
| `build-week03.py` | Turns `det-lab.html` into the offline single file. |
| `test-week03.js` | Headless Playwright check for Week 3: offline load, every station, every answer, the quiz and three screen widths. |
| `w5-body.html` | Week 5 (Linear Equations) markup only, in the same form as `w1-body.html`. |
| `w5-app-1.js` to `w5-app-4.js` | Week 5 JavaScript in four parts: helpers, the graph plotter and the matrix maths; stations 01 to 04; the problem engine and the questions for stations 05 to 08 (all the maths is in `PROBS`); station 09 and the quiz. |
| `assemble-week05.py` | Joins the Week 2 style block, the Week 3 and Week 5 additions, the embedded fonts, the shared navigation code, `w5-body.html` and the four script parts into `linear-lab.html`. |
| `build-week05.py` | Turns `linear-lab.html` into the Week 5 offline file. |
| `test-week05.js` | Headless check for Week 5: every station, every practice step with independent answers, the quiz and three screen widths. |
| `overflow-week05.js` | Lists any maths, graph or practice box wider than its box at 1440, 768 and 390 px. |
| `w6-body.html` | Week 6 (Limits) markup only. |
| `w6-app-1.js` to `w6-app-4.js` | Week 6 (Limits) JavaScript in four parts: helpers and the graph plotter; stations 01 to 05; the problem engine and the questions for stations 06 and 08; station 07 and the quiz. |
| `assemble-week06.py` | Builds `limits-lab.html` in the same way as `assemble-week05.py`. |
| `build-week06.py` | Turns `limits-lab.html` into the Week 6 offline file. |
| `test-week06.js` | Headless check for the Week 6 Limits page. |
| `overflow-week06.js` | The overflow check for Week 6. |
| `w7-body.html` | Week 7 (Derivatives) markup only. |
| `w7-app-1.js` to `w7-app-4.js` | Week 7 JavaScript in four parts: helpers and the graph plotter; stations 01 to 06; the problem engine and the questions for stations 04, 07 and 08; station 09 and the quiz. |
| `assemble-week07.py` | Builds `derivatives-lab.html` in the same way as `assemble-week06.py`. |
| `build-week07.py` | Turns `derivatives-lab.html` into the Week 7 offline file. |
| `test-week07.js` | Headless check for the Week 7 Derivatives page. |
| `m1-body.py` | Mock Test 1 questions and worked solutions. Writes `m1-body.html`. |
| `m1-app.js` | Mock Test 1 JavaScript: showing the solutions, the answer checks and the extras. |
| `assemble-mock01.py` | Builds `mock-test-1.html` in the same way as `assemble-week07.py`. |
| `build-mock01.py` | Turns `mock-test-1.html` into the offline file for `mock01/index.html`. |
| `test-mock01.js` | Headless check for the Mock Test 1 page. |
| `extra-practice.py` | The 15 "More practice" questions for each of Weeks 1, 2, 3 and 5. It computes every answer, writes the working, and rewrites the marked block in the four body files and the Week 2 copy of `xp-app.js`. |
| `xp-app.js` | Marks the More practice answers. Shared by Weeks 1, 2, 3 and 5. |
| `test-extra-practice.js` | Headless check for the More practice station in any of the four built files. |
| `fonts/` | IBM Plex Sans, IBM Plex Mono and Newsreader, latin subset, weights 400 to 600, with their licences (SIL Open Font License). The Limits page embeds these so it needs no internet connection for fonts. |
| `assemble-week01.py` | Joins the Week 2 style block, the Week 2 shared navigation code, `w1-body.html` and `w1-app.js` into `vector-lab.html`. |
| `build-week01.py` | Turns `vector-lab.html` into the offline single file. |
| `build-week02.py` | Turns `matrix-lab.html` into the offline single file. |

Weeks 1, 3, 5 and 6 are assembled from parts so that they share the Week 2 stylesheet and navigation
code exactly. Change the style block in `matrix-lab.html` and every week picks it up on
the next build. Week 3 adds a few of its own rules in `assemble-week03.py`, and Weeks 5 and 6 add more in
`assemble-week05.py` and `assemble-week06.py`.

## MathJax

The build embeds MathJax 3.2.2, tex-svg build. It is not kept in this repository.
Fetch it before building:

    npm pack mathjax@3.2.2
    tar xf mathjax-3.2.2.tgz
    mkdir -p mj && mv package mj/

The build scripts expect it at `mj/package/es5/tex-svg.js` relative to the working
directory.

## Building

Run from the directory that holds the source files and the `mj` folder:

    python3 extra-practice.py      # only after changing the More practice questions or xp-app.js
    python3 assemble-week01.py     # writes vector-lab.html
    python3 build-week01.py        # writes the Week 1 offline file
    python3 build-week02.py        # writes the Week 2 offline file
    python3 assemble-week03.py     # writes det-lab.html
    python3 build-week03.py        # writes the Week 3 offline file
    python3 assemble-week05.py     # writes linear-lab.html
    python3 build-week05.py        # writes the Week 5 offline file
    python3 assemble-week06.py     # writes limits-lab.html
    python3 build-week06.py        # writes the Week 6 offline file
    python3 assemble-week07.py     # writes derivatives-lab.html
    python3 build-week07.py        # writes the Week 7 offline file
    python3 m1-body.py             # writes m1-body.html
    python3 assemble-mock01.py     # writes mock-test-1.html
    python3 build-mock01.py        # writes the Mock Test 1 offline file

Each build script writes to a timestamped filename. To test Weeks 3, 5, 6 or 7, run
`node test-week03.js <built file>`, `node test-week05.js <built file>`, `node test-week06.js <built file>` or `node test-week07.js <built file>`; it needs Playwright with Chromium. Copy the result over
`weekNN/index.html`.
