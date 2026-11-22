<script setup lang="ts">
import { nextTick, ref } from "vue";
import { downloadCsv, runBenchmarks } from "../shared/benchmark";
import type { BenchmarkResult, Priority, Task } from "../shared/types";
import { priorities } from "../shared/types";
import { nextTaskId } from "../shared/taskId";

const tasks = ref<Task[]>([]);
const name = ref("");
const priority = ref<Priority>("Medium");
const results = ref<BenchmarkResult[]>([]);
const running = ref(false);
const status = ref("Run the suite to measure median timings across 3 rounds.");

function addTask() {
  const trimmed = name.value.trim();
  if (!trimmed) return;
  tasks.value.push({ id: nextTaskId(tasks.value), name: trimmed, priority: priority.value });
  name.value = "";
}

function updateTask(id: number, patch: Partial<Pick<Task, "name" | "priority">>) {
  tasks.value = tasks.value.map((task) => task.id === id ? { ...task, ...patch } : task);
}

function removeTask(id: number) {
  tasks.value = tasks.value.filter((task) => task.id !== id);
}

async function waitForRender() {
  await nextTick();
}

async function benchmark() {
  running.value = true;
  status.value = "Benchmark running — please keep this tab in the foreground.";
  try {
    results.value = await runBenchmarks("Vue", (next) => { tasks.value = next; }, waitForRender);
    status.value = "Complete. Results are medians of 3 runs and can be exported as CSV.";
  } catch (error) {
    status.value = `Benchmark failed: ${error instanceof Error ? error.message : String(error)}`;
  } finally {
    running.value = false;
  }
}
</script>

<template>
  <main class="app-shell">
    <div class="topline"><a class="back-link" href="/">← All frameworks</a><span class="framework-tag">Vue · reactive list</span></div>
    <h1 class="app-title">Task board</h1>
    <p class="app-subtitle">Add, edit, and remove tasks. Then run the same DOM benchmark used by every framework.</p>
    <div class="workspace">
      <section class="panel" aria-label="Task list">
        <h2 class="panel-heading">Your tasks <span class="count">{{ tasks.length }} ITEMS</span></h2>
        <form class="task-form" @submit.prevent="addTask">
          <input class="field" aria-label="Task name" placeholder="What needs doing?" v-model="name" />
          <select class="field" aria-label="New task priority" v-model="priority">
            <option v-for="item in priorities" :key="item">{{ item }}</option>
          </select>
          <button class="primary-button" type="submit">Add task</button>
        </form>
        <div class="task-list">
          <p v-if="tasks.length === 0" class="empty-state">Your task list is clear. Add a task or run the benchmark.</p>
          <div v-for="task in tasks" :key="task.id" class="task-row">
            <input class="task-input" :aria-label="'Task name: ' + task.name" v-model="task.name" />
            <select class="priority-select" :aria-label="'Priority for ' + task.name" v-model="task.priority">
              <option v-for="item in priorities" :key="item">{{ item }}</option>
            </select>
            <button class="delete-button" type="button" :aria-label="'Remove ' + task.name" @click="removeTask(task.id)">Remove</button>
          </div>
        </div>
      </section>
      <aside>
        <section class="panel">
          <h2 class="panel-heading">DOM benchmark</h2>
          <p class="benchmark-copy">Measures 100 / 500 / 1,000-task render, then updates and deletes 50 tasks from a 1,000-task list. Three rounds; median reported.</p>
          <button class="primary-button" type="button" :disabled="running" @click="benchmark">{{ running ? "Running…" : "Run benchmark" }}</button>
          <p class="status" role="status">{{ status }}</p>
        </section>
        <section v-if="results.length" class="panel results">
          <h2 class="panel-heading">Results <button class="secondary-button" type="button" @click="downloadCsv(results)">Export CSV</button></h2>
          <div class="table-scroll"><table><thead><tr><th>Operation</th><th>Tasks</th><th>Median</th></tr></thead>
            <tbody><tr v-for="result in results" :key="result.operation"><td>{{ result.operation }}</td><td>{{ result.tasks.toLocaleString() }}</td><td>{{ result.milliseconds.toFixed(2) }} ms</td></tr></tbody>
          </table></div>
        </section>
        <a class="compare-link" href="/REPORT.md">Protocol &amp; reflection →</a>
      </aside>
    </div>
  </main>
</template>
