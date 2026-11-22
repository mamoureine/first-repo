<script lang="ts">
  import { tick } from "svelte";
  import { downloadCsv, runBenchmarks } from "../shared/benchmark";
  import type { BenchmarkResult, Priority, Task } from "../shared/types";
  import { priorities } from "../shared/types";
  import { nextTaskId } from "../shared/taskId";
  import "../styles.css";

  let tasks = $state<Task[]>([]);
  let name = $state("");
  let priority = $state<Priority>("Medium");
  let results = $state<BenchmarkResult[]>([]);
  let running = $state(false);
  let status = $state("Run the suite to measure median timings across 3 rounds.");

  function addTask() {
    const trimmed = name.trim();
    if (!trimmed) return;
    tasks = [...tasks, { id: nextTaskId(tasks), name: trimmed, priority }];
    name = "";
  }

  function updateTask(id: number, patch: Partial<Pick<Task, "name" | "priority">>) {
    tasks = tasks.map((task) => task.id === id ? { ...task, ...patch } : task);
  }

  async function waitForRender() {
    await tick();
  }

  async function benchmark() {
    running = true;
    status = "Benchmark running — please keep this tab in the foreground.";
    try {
      results = await runBenchmarks("Svelte", (next) => { tasks = next; }, waitForRender);
      status = "Complete. Results are medians of 3 runs and can be exported as CSV.";
    } catch (error) {
      status = `Benchmark failed: ${error instanceof Error ? error.message : String(error)}`;
    } finally {
      running = false;
    }
  }
</script>

<main class="app-shell">
  <div class="topline"><a class="back-link" href="/">← All frameworks</a><span class="framework-tag">Svelte · keyed each</span></div>
  <h1 class="app-title">Task board</h1>
  <p class="app-subtitle">Add, edit, and remove tasks. Then run the same DOM benchmark used by every framework.</p>
  <div class="workspace">
    <section class="panel" aria-label="Task list">
      <h2 class="panel-heading">Your tasks <span class="count">{tasks.length} ITEMS</span></h2>
      <form class="task-form" onsubmit={(event) => { event.preventDefault(); addTask(); }}>
        <input class="field" aria-label="Task name" placeholder="What needs doing?" bind:value={name} />
        <select class="field" aria-label="New task priority" bind:value={priority}>
          {#each priorities as item (item)}<option>{item}</option>{/each}
        </select>
        <button class="primary-button" type="submit">Add task</button>
      </form>
      <div class="task-list">
        {#if tasks.length === 0}
          <p class="empty-state">Your task list is clear. Add a task or run the benchmark.</p>
        {:else}
          {#each tasks as task (task.id)}
            <div class="task-row">
              <input class="task-input" aria-label="Task name: {task.name}" value={task.name} oninput={(event) => updateTask(task.id, { name: event.currentTarget.value })} />
              <select class="priority-select" aria-label="Priority for {task.name}" value={task.priority} onchange={(event) => updateTask(task.id, { priority: event.currentTarget.value as Priority })}>
                {#each priorities as item (item)}<option>{item}</option>{/each}
              </select>
              <button class="delete-button" type="button" aria-label="Remove {task.name}" onclick={() => { tasks = tasks.filter((item) => item.id !== task.id); }}>Remove</button>
            </div>
          {/each}
        {/if}
      </div>
    </section>
    <aside>
      <section class="panel">
        <h2 class="panel-heading">DOM benchmark</h2>
        <p class="benchmark-copy">Measures 100 / 500 / 1,000-task render, then updates and deletes 50 tasks from a 1,000-task list. Three rounds; median reported.</p>
        <button class="primary-button" type="button" disabled={running} onclick={benchmark}>{running ? "Running…" : "Run benchmark"}</button>
        <p class="status" role="status">{status}</p>
      </section>
      {#if results.length}
        <section class="panel results">
          <h2 class="panel-heading">Results <button class="secondary-button" type="button" onclick={() => downloadCsv(results)}>Export CSV</button></h2>
          <div class="table-scroll"><table><thead><tr><th>Operation</th><th>Tasks</th><th>Median</th></tr></thead>
            <tbody>{#each results as result (result.operation)}<tr><td>{result.operation}</td><td>{result.tasks.toLocaleString()}</td><td>{result.milliseconds.toFixed(2)} ms</td></tr>{/each}</tbody>
          </table></div>
        </section>
      {/if}
      <a class="compare-link" href="/REPORT.md">Protocol & reflection →</a>
    </aside>
  </div>
</main>
