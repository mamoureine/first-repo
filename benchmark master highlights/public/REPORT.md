# DOM benchmark results and reflection

## Benchmark protocol

All four apps were built in production mode and run locally in the same browser session. Each value is the median of three runs. Timings use `performance.now()` from state replacement until the framework commits the corresponding DOM update; browser paint and layout are excluded. Update and deletion start with 1,000 tasks; update changes the first 50 task names and priorities, and deletion removes the first 50 rows. Results are environment-specific. Memory usage was not collected.

Versions: React 19.3.1, Angular 20.3.35, Vue 3.5.46, Svelte 5.59.1, and Vite 6.4.6.

## Results

Median DOM-commit time in milliseconds (lower is faster):

| Framework | Initial: 100 | Initial: 500 | Initial: 1,000 | Update 50 of 1,000 | Delete 50 of 1,000 |
|---|---:|---:|---:|---:|---:|
| React | 3.30 | 13.10 | 23.40 | 1.50 | 0.60 |
| Angular | 4.80 | 26.60 | 54.70 | 2.70 | 48.70 |
| Vue | 2.40 | 12.60 | 23.80 | 4.50 | 4.80 |
| Svelte | 2.80 | 18.60 | 31.10 | 4.30 | 3.20 |

Rerun the suite on the machine/browser used for submission and replace the table if the environment differs. Each app also exports its own results; the checked-in comparison is in [benchmark-results.csv](./benchmark-results.csv).

## Reflection

Implementing the same editable list across four frameworks took care beyond the basic add/remove flow: stable keys, controlled fields, priority edits, and repeatable benchmark setup had to behave alike. In React, the main optimization challenge was limiting re-renders of unchanged rows; memoized row components and stable callbacks keep the update focused. Angular's `ngFor`, `ngIf`, and `ngModel` make bindings explicit, but the directive and form-control work per row adds overhead. Vue's reactive bindings are concise, while immutable replacement in the benchmark keeps update behavior comparable. Svelte's keyed each block makes list changes direct, and `tick()` provides a clear point to measure committed DOM.

The measurements show no universal winner. Vue was fastest for initial renders at 100 and 500 tasks (2.40 ms and 12.60 ms), while React narrowly led at 1,000 (23.40 ms versus Vue's 23.80 ms). React had the fastest 50-task update (1.50 ms) and deletion (0.60 ms) in this run. Svelte remained competitive for deletion at 3.20 ms. Angular's 1,000-task initial render took 54.70 ms, and deleting 50 rows took 48.70 ms; the repeated forms in each row make teardown substantially more expensive in this implementation. These are small, single-machine samples, not framework-wide rankings: bundle mode, browser scheduling, rendering strategy, and row design all affect the result. The harness measures framework DOM commits, not paint, layout, or memory, so a second run with browser profiling and heap snapshots would answer different performance questions.
