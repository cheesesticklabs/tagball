# Tagball: Teaching AI Through Rewards

Open `index.html` in a browser, or run `node serve.cjs` and open http://127.0.0.1:8767. Upload this folder's contents to a GitHub Pages root to host it. No install, build, sign-in, API key, or external service is required.

The AI engine and worker are byte-for-byte copies of the prior classroom build. This release rebuilds the assignment and interface around them.

## Student assignment

Do Now → eight teacher-led guided pages → independent lab → final comparison → discussion → three-question exit ticket → one digital report.

All seven reward weights are visible together and independently editable. Students may edit any combination before training. The first trial validates exactly one change; the second requires at least two simultaneous changes; the third requires a distinct evidence-driven revision. These restrictions are checked at training, not implemented by hiding or globally locking controls.

The default reference also requires a prediction and a reflection. Each student experiment freezes its prediction and full reward configuration before a fresh model trains. Testing runs automatically afterward. Required reflections stay inline. Earlier models are never reused for new training. All previous configurations, metrics, behavior counts, graphs, and same-state Q-values remain in the main comparison table while students design.

Completion requires the default reference, three distinct tested student configurations with predictions and reflections, final model selection and analysis, the Do Now, three exit answers, name, and period. Partial reports remain available and are explicitly marked incomplete. Quality is assessed by the teacher; the app checks participation, not a required improvement or arbitrary word count.

Use My work to download a JSON resume file or load V1/V2/V3 progress. Earlier models are retained as prior-version evidence and do not silently satisfy the new assignment's missing predictions and reflections. Progress saves in a separate V3 IndexedDB database. Interrupted training resumes the last successfully saved checkpoint; Stop keeps completed batches. JSON is not a second required submission.

Export the actual completed report through Print / Save as PDF in the report viewer and upload that single report to Classroom. No worksheets or blank student documents are included. Beat your bot is optional: choose a saved AI (or the untrained model), control the blue runner with arrows/WASD/Space or the on-screen pad, and escape for 60 catcher turns. The runner moves every third catcher turn. No training or experiment records change. Skip goes directly to discussion. This human challenge is not a standardized test.

## Checks

`node tests/engine.cjs` checks the unchanged game/Q-learning engine. `node tests/lesson.cjs` runs the default and three genuinely trained student experiments, completion gates, immutable archives, multi-weight design, migration, and corruption checks.

Actual managed-Chromebook downloads, PDF export, and Classroom upload still require a school-device smoke test. Browser-tool download permission was declined in earlier QA and is not bypassed. This package is prepared for static hosting; it is not a claim that the district workflow has been verified.
