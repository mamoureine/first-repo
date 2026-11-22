import React, { memo, useCallback, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { runBenchmarks, downloadCsv } from "../shared/benchmark";
import type { BenchmarkResult, Priority, Task } from "../shared/types";
import { priorities } from "../shared/types";
import { BenchmarkTable } from "../shared/BenchmarkTable";
import { nextTaskId } from "../shared/taskId";
import "../styles.css";

interface TaskRowProps {
  task: Task;
  onUpdate: (id: number, patch: Partial<Pick<Task, "name" | "priority">>) => void;
  onRemove: (id: number) => void;
}

const TaskRow = memo(function TaskRow({ task, onUpdate, onRemove }: TaskRowProps) {
  return (
    <div className="task-row">
      <input className="task-input" aria-label={`Task name: ${task.name}`} value={task.name} onChange={(event) => onUpdate(task.id, { name: event.target.value })} />
      <select className="priority-select" aria-label={`Priority for ${task.name}`} value={task.priority} onChange={(event) => onUpdate(task.id, { priority: event.target.value as Priority })}>
        {priorities.map((item) => <option key={item}>{item}</option>)}
      </select>
      <button className="delete-button" type="button" aria-label={`Remove ${task.name}`} onClick={() => onRemove(task.id)}>Remove</button>
    </div>
  );
});

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [name, setName] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("Run the suite to measure median timings across 3 rounds.");

  function addTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setTasks((current) => [...current, { id: nextTaskId(current), name: trimmed, priority }]);
    setName("");
  }

  const updateTask = useCallback((id: number, patch: Partial<Pick<Task, "name" | "priority">>) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, ...patch } : task));
  }, []);

  const removeTask = useCallback((id: number) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  }, []);

  async function benchmark() {
    setRunning(true);
    setStatus("Benchmark running — please keep this tab in the foreground.");
    try {
      const measured = await runBenchmarks("React", (next) => flushSync(() => setTasks(next)), async () => {});
      setResults(measured);
      setStatus("Complete. Results are medians of 3 runs and can be exported as CSV.");
    } catch (error) {
      setStatus(`Benchmark failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className="app-shell">
      <div className="topline"><a className="back-link" href="/">← All frameworks</a><span className="framework-tag">React · keyed state</span></div>
      <h1 className="app-title">Task board</h1>
      <p className="app-subtitle">Add, edit, and remove tasks. Then run the same DOM benchmark used by every framework.</p>
      <div className="workspace">
        <section className="panel" aria-label="Task list">
          <h2 className="panel-heading">Your tasks <span className="count">{tasks.length} ITEMS</span></h2>
          <form className="task-form" onSubmit={addTask}>
            <input className="field" aria-label="Task name" placeholder="What needs doing?" value={name} onChange={(event) => setName(event.target.value)} />
            <select className="field" aria-label="New task priority" value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
              {priorities.map((item) => <option key={item}>{item}</option>)}
            </select>
            <button className="primary-button" type="submit">Add task</button>
          </form>
          <div className="task-list">
            {tasks.length === 0 ? <p className="empty-state">Your task list is clear. Add a task or run the benchmark.</p> : tasks.map((task) => <TaskRow key={task.id} task={task} onUpdate={updateTask} onRemove={removeTask} />)}
          </div>
        </section>
        <aside>
          <section className="panel">
            <h2 className="panel-heading">DOM benchmark</h2>
            <p className="benchmark-copy">Measures 100 / 500 / 1,000-task render, then updates and deletes 50 tasks from a 1,000-task list. Three rounds; median reported.</p>
            <button className="primary-button" type="button" disabled={running} onClick={benchmark}>{running ? "Running…" : "Run benchmark"}</button>
            <p className="status" role="status">{status}</p>
          </section>
          {results.length > 0 && <section className="panel results">
            <h2 className="panel-heading">Results <button className="secondary-button" type="button" onClick={() => downloadCsv(results)}>Export CSV</button></h2>
            <BenchmarkTable results={results} />
          </section>}
          <a className="compare-link" href="/REPORT.md">Protocol & reflection →</a>
        </aside>
      </div>
    </main>
  );
}

createRoot(document.getElementById("app")!).render(<App />);
