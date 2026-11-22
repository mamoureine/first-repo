# Framework DOM benchmark

A matching task manager in React, Angular, Vue, and Svelte, with a built-in benchmark for rendering, editing, and deleting task rows.

## Run the applications

Requirements: Node.js 20.19+ and npm.

```bash
npm install
npm run serve
```

`npm run serve` builds optimized production bundles and serves the framework picker at <http://localhost:5173/>. Angular runs separately at <http://localhost:4300/>. The picker links to all four apps.

For day-to-day Vite development of React, Vue, and Svelte, run `npm run dev`. Angular's standalone app is built with the Angular CLI; use `npm run build:angular` after changing it.

## Project map

- `src/react/` — React state and memoized keyed task rows
- `angular-src/` — standalone Angular app using `*ngFor`, `*ngIf`, and `ngModel`
- `src/vue/` — Vue single-file component with reactive state and directives
- `src/svelte/` — Svelte 5 component with `$state` and keyed `{#each}`
- `src/shared/` — task types, IDs, CSV export, and common benchmark sequence
- [Benchmark report](./public/REPORT.md) — benchmark protocol, results, and reflection
- [Benchmark results CSV](./public/benchmark-results.csv) — measured comparison data

## Benchmark

In any app, select **Run benchmark**. It measures initial renders of 100, 500, and 1,000 tasks, then updates 50 task names/priorities and removes 50 rows from a 1,000-task list. Each operation runs three times; the median is shown and can be exported from the app as CSV.

The timer ends after the framework commits the update to the DOM; it excludes browser paint and layout. Results vary by browser, hardware, and framework version. See the [benchmark report](./public/REPORT.md) for the recorded run and its limitations.
