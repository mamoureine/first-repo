export type Priority = "Low" | "Medium" | "High";

export interface Task {
  id: number;
  name: string;
  priority: Priority;
}

export interface BenchmarkResult {
  framework: string;
  operation: string;
  tasks: number;
  milliseconds: number;
}

export const priorities: Priority[] = ["Low", "Medium", "High"];

export function createTasks(count: number): Task[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Benchmark task ${index + 1}`,
    priority: priorities[index % priorities.length],
  }));
}
