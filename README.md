# cheat_check

A local similarity checker for student PDF submissions, built for PDFs that are mostly screenshots.
It finds copied screenshots even after they were re-exported, cropped, resized, mirrored or inverted.
It also finds shared OCR text, and code that was copied with renamed identifiers.
Everything runs on your computer: no cloud OCR and no external APIs.

Results rank submissions for a person to review. Every signal links to its evidence.
A score is never a finding of misconduct.

## Start

```bash
uv sync
uv run python -m checker.cli serve        # opens http://127.0.0.1:8000
```

1. Create an assignment (optionally with open/deadline dates).
2. Drag PDFs onto the dashboard. You can also copy files into `data/inbox/<assignment name>/`.
   Students are identified by SRN (`PES1UG25CS138`, `PES1202604133`): first from the filename, then from the
   cover page text. Without an SRN the filename is used. Change the pattern with the `srn_regex` setting.
3. Files are processed in the background. The dashboard updates live and ranks submissions HIGH / MEDIUM / LOW.
4. Open a submission to see where its content came from, the signals with evidence, and side-by-side comparisons.
   Record your review as *reviewed*, *false positive* or *needs follow-up*.

Useful extras:

- **Boilerplate:** upload the assignment brief or starter code on the dashboard ("Assignment setup").
  Or click "Ignore everywhere" on a matched item. That content is then ignored for everyone.
- **Not a match:** when two items are flagged as the same but are not, click **Not a match**. It is on the comparison
  page, on each match in a submission's integrity tab and on each card of the "See all matches" page. That pair of
  items stops counting right away, for every kind of match and in both directions, and the assignment is re-scanned
  so coverage, flags and tiers update. The toast has an Undo, and the rule stays under Settings, "Ignored content"
  ("not a match") until you remove it. Other pairs involving the same items are not affected.
- **Ignore part of an image or text, in every PDF:** select the lines ("Ignore part of the text…") or drag a box
  ("Ignore part of the image…") once, in one PDF. The re-scan then looks for that same passage in every other PDF of the
  assignment. Text is found by fuzzy matching against each PDF's own OCR text, so a different font size, theme, line
  wrapping or a few OCR mistakes do not hide it. A boxed part that has no text (an icon, a tool bar) is also searched
  for by its pixels at several scales. Wherever it is found, that text stops counting and that area is blanked before
  images are compared, so two other PDFs that only share the ignored passage no longer match each other. Found areas
  show as grey dashed boxes. Settings, "Ignored content" says how many places each rule was applied in, and "Stop
  ignoring" removes it and re-scans. "Ignore everywhere" on a whole item works the same way: its copies in other
  PDFs, even resized or cropped ones, are ignored, while unrelated content on the same page is still checked.
- **Not a match:** when two items are flagged as the same but are not, click **Not a match**. It is on the comparison
  page, on each match in a submission's integrity tab and on each card of the "See all matches" page. That pair of
  items stops counting right away, for every kind of match and in both directions, and the assignment is re-scanned
  so coverage, flags and tiers update. The toast has an Undo, and the rule stays under Settings, "Ignored content"
  ("not a match") until you remove it. Other pairs involving the same items are not affected.
- **Ignore part of an image:** on an image item (the item page, the integrity tab or a comparison page) use "Ignore part
  of the image…" and drag a box over the part, for example a question header or a tool bar, then confirm. The app finds
  that same part in every image of the assignment, even at another size, blanks it out before images are compared and
  drops the text read from it. Matches that depended only on that part disappear after the automatic re-scan, and the
  rest of each image still counts. Ignored parts show as grey dashed boxes. Undo under Settings, "Ignored content".
- **Ignore only the question:** when a flagged item holds a question and an answer, use "Ignore part of the text"
  (on the submission's integrity tab, or under the text on a comparison page). Tick the question lines and confirm.
  Only those lines are ignored, in that assignment. The answer still counts. Undo it under Settings, "Ignored content".
- **Past cohorts:** upload them as *seed*. Seeds are compared against but never flagged.
- **Reference sources:** model answers or known online solutions.
- **Roster** (Settings): a CSV with `student_id,name,username,email`. With a roster, screenshots that show
  another student's name, ID, username or email are flagged.
- **Grade only what you filtered:** pick filters on the dashboard. "Flags" (has flags / nothing flagged) is separate
  from the Integrity state, so they combine, for example Integrity "Decided" with "Nothing flagged". Opening a student
  from that list keeps the filters: Previous, Next, the `[` and `]` keys and "Release and next" only walk the filtered
  list. The top right of the grader shows "Filtered, 3 of 72" (or "All submissions, 3 of 181") and a "Clear filter"
  button that switches to walking every submission. The breadcrumb returns to the dashboard with the same filters.
- **Everyone who shares an item:** click a screenshot or typed answer on a submission's integrity tab (or "See all
  matches") to open it in a new tab. The page shows that item next to every other submission that has it, with why each
  one matches (same picture, cropped copy, shared wording) and a link to compare any pair side by side.
- **Dashboard list:** it shows "Showing N of M" while a search or filter is on. Submissions, assignments and
  comparison buttons are real links, so right-click, middle-click or Ctrl/Cmd-click opens them in a new tab.
- **Delete one uploaded file:** the red "Delete" at the end of a student's row on the dashboard, or "Delete file" in
  the grader. It removes that file with its marks, grade and integrity results, and its stored copy. The rest of the
  assignment is re-scanned without it. A copy in `data/inbox/` is removed too, so it does not come back on restart.
- **Release all drafts:** the "Release N drafts" button on the dashboard (or More, "Release all drafts…") releases every
  draft grade at once. It follows the same rules as releasing one by one: a draft with missing marks, one still being
  checked, or a flagged one that is waiting for your integrity decision is skipped, and you are told how many and why.
  "Show them" lists the skipped drafts.
- **Delete one assignment:** the X on the assignment list, or More, "Delete this assignment". It removes that
  assignment's submissions, grades, decisions and stored files, and nothing else. Settings, the roster and other
  assignments stay. "Erase all data" in Settings is the only way to wipe everything.
- **Re-scan progress:** while a re-scan runs, the dashboard shows the step (re-reading changed files, comparing,
  scoring), how many submissions are done, the file it is on and a time estimate.
- **Stopping and restarting:** unfinished files are queued in the database and continue on the next start. Keep using
  the same `data/` folder.
- **Clusters:** groups of submissions that share distinctive content.
- **Calibrate:** score distributions with a suggested cutoff. Change thresholds in Settings, then Re-scan.
- **Export CSV** and **Print report** (from a submission page).

Content that most submissions share (such as the expected program output) gets little or no weight.
This keeps similar-but-honest work LOW.

## Front end

The web UI is a React Native app (Expo, running on react-native-web) in `checker/frontend/`. FastAPI serves its
build and a JSON API under `/api` (`checker/app/api.py`), which reuses the same grading and verification code
as the older server-rendered pages. Those pages are still there: they show when the build is missing, or with `?legacy=1`.

```bash
cd checker/frontend
npm install
npm run build        # writes checker/app/static/spa, which the server picks up on the next start
npm run dev          # development: starts the Python server and Expo with hot reload, open http://localhost:8081
```

The built UI is committed in `checker/app/static/spa`, so you do not need Node to run the app. If you change anything in
`checker/frontend`, run `npm run build` again and commit the result.
Themes follow the PESUcoin design system (`src/theme`): light or dark, from the icon in the top bar. Until you pick one, the app starts in your system's scheme.
The summary numbers roll to their new value with Count Up from [React Bits](https://reactbits.dev) by David Haz
(MIT + Commons Clause). It lives in `src/reactbits` with its license, and the screens use it through `src/ui/fx.tsx`.

## Using a GPU

OCR is the slow step and the only one that can use a GPU. Image hashing and screenshot matching run on the CPU.

The default install already includes the GPU build of onnxruntime, so the normal command uses the GPU when it can:

```bash
uv sync
uv run python -m checker.cli serve
```

- **Windows:** DirectML, which works with NVIDIA, AMD and Intel GPUs. You only need up-to-date graphics drivers.
- **Linux with an NVIDIA GPU:** CUDA. The CUDA libraries come through pip. You only need the NVIDIA driver.
- **macOS:** CPU.

At start-up the server prints `OCR: rapidocr on GPU (directml)` or `... on CPU`. If the GPU cannot be used (no GPU,
old driver, a library problem), the app logs why and falls back to the CPU on its own.

Settings (restart to apply): `ocr_device` is `auto` (default), `cpu`, `cuda` or `directml`. `ocr_gpu_id` picks the GPU
when there is more than one, for example a laptop with a built-in and a dedicated GPU: try `1` if it is using the
wrong one. Environment variables work too, such as `CHECKER_OCR_DEVICE=cpu`.

## Command line

```bash
uv run python -m checker.cli ingest path/to/pdfs --assignment HW1 [--roster roster.csv] [--seed]
uv run python -m checker.cli rescan HW1 [--all]
uv run python -m checker.cli boilerplate brief.pdf --assignment HW1
uv run python -m checker.cli calibrate HW1
uv run python -m checker.cli bench-ocr folder_of_pngs/
uv run python -m checker.cli synth tests/synth/out   # synthetic corpus with known copy cases
```

Data (database, stored images, settings overrides) lives in `data/`. Set `CHECKER_DATA_DIR` to change it.
Every setting can also be set as an environment variable, such as `CHECKER_OCR_ENGINE=tesseract`.
It runs fully offline once installed: PDFs, OCR models and results never leave your computer.

## Tests

```bash
uv run pytest                       # includes the synthetic-corpus test (a few minutes, runs OCR)
uv run pytest --ignore tests/test_corpus.py   # fast
```
