import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { downloadCsv, runBenchmarks } from "../src/shared/benchmark";
import type { BenchmarkResult, Priority, Task } from "../src/shared/types";
import { priorities } from "../src/shared/types";
import { nextTaskId } from "../src/shared/taskId";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./app.component.html",
})
export class AppComponent {
  constructor(private readonly changeDetector: ChangeDetectorRef) {}

  readonly priorities = priorities;
  readonly tasks = signal<Task[]>([]);
  readonly results = signal<BenchmarkResult[]>([]);
  name = "";
  priority: Priority = "Medium";
  running = false;
  status = "Run the suite to measure median timings across 3 rounds.";

  addTask(): void {
    const trimmed = this.name.trim();
    if (!trimmed) return;
    this.tasks.update((current) => [...current, { id: nextTaskId(current), name: trimmed, priority: this.priority }]);
    this.name = "";
  }

  updateTask(id: number, patch: Partial<Pick<Task, "name" | "priority">>): void {
    this.tasks.update((current) => current.map((task) => task.id === id ? { ...task, ...patch } : task));
  }

  removeTask(id: number): void {
    this.tasks.update((current) => current.filter((task) => task.id !== id));
  }

  trackTask(_index: number, task: Task): number {
    return task.id;
  }

  async benchmark(): Promise<void> {
    this.running = true;
    this.status = "Benchmark running — please keep this tab in the foreground.";
    try {
      this.results.set(await runBenchmarks("Angular", (tasks) => {
        this.tasks.set(tasks);
        this.changeDetector.detectChanges();
      }, async () => {}));
      this.status = "Complete. Results are medians of 3 runs and can be exported as CSV.";
    } catch (error) {
      this.status = `Benchmark failed: ${error instanceof Error ? error.message : String(error)}`;
    } finally {
      this.running = false;
    }
  }

  exportCsv(): void {
    downloadCsv(this.results());
  }
}
