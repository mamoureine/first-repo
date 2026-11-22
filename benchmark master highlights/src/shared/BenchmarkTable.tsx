import type { BenchmarkResult } from "./types";

export function BenchmarkTable({ results }: { results: BenchmarkResult[] }) {
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>Operation</th><th>Tasks</th><th>Median</th></tr></thead>
        <tbody>
          {results.map((result) => (
            <tr key={result.operation}>
              <td>{result.operation}</td>
              <td>{result.tasks.toLocaleString()}</td>
              <td>{result.milliseconds.toFixed(2)} ms</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
