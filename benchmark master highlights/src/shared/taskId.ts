import type { Task } from "./types";

export function nextTaskId(tasks: Task[]): number {
  return Math.max(Date.now(), ...tasks.map((task) => task.id + 1));
}
