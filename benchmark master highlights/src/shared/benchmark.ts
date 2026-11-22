import type { BenchmarkResult, Task } from "./types";
import { createTasks } from "./types";

export type SetTasks = (tasks: Task[]) => void;
export type WaitForRender = () => Promise<void>;

export async function runBenchmarks(
  framework: string,
  setTasks: SetTasks,
  waitForRender: WaitForRender,
): Promise<BenchmarkResult[]> {
  const samples = new Map<string, number[]>();
  const record = (key: string, duration: number) => {
    const values = samples.get(key) ?? [];
    values.push(duration);
    samples.set(key, values);
  };

  for (let round = 0; round < 3; round += 1) {
    for (const count of [100, 500, 1000]) {
      const tasks = createTasks(count);
      const start = performance.now();
      setTasks(tasks);
      await waitForRender();
      record(`Initial render (${count})`, performance.now() - start);
      setTasks([]);
      await waitForRender();
    }

    const tasks = createTasks(1000);
    setTasks(tasks);
    await waitForRender();
    const updated: Task[] = tasks.map((task, index) => {
      if (index >= 50) return task;
      const priority: Task["priority"] = task.priority === "High" ? "Low" : "High";
      return { ...task, name: `${task.name} · updated`, priority };
    });
    let start = performance.now();
    setTasks(updated);
    await waitForRender();
    record("Update 50 tasks", performance.now() - start);

    start = performance.now();
    setTasks(tasks.filter((_, index) => index >= 50));
    await waitForRender();
    record("Delete 50 tasks", performance.now() - start);
    setTasks([]);
    await waitForRender();
  }

  return Array.from(samples, ([operation, values]) => ({
    framework,
    operation,
    tasks: operation.startsWith("Initial render")
      ? Number(operation.match(/\d+/)?.[0] ?? 0)
      : 1000,
    milliseconds: Number(median(values).toFixed(2)),
  }));
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

export function downloadCsv(results: BenchmarkResult[]): void {
  const rows = [
    ["Framework", "Operation", "Task count", "Median time (ms)"],
    ...results.map(({ framework, operation, tasks, milliseconds }) => [
      framework,
      operation,
      String(tasks),
      milliseconds.toFixed(2),
    ]),
  ];
  const blob = new Blob([rows.map((row) => row.map(csvCell).join(",")).join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${results[0]?.framework.toLowerCase() ?? "framework"}-benchmark.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}
