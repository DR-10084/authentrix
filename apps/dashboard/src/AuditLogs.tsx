import { useEffect, useState } from "react";

type AuditLog = {
  _id: string;
  actorId?: { name: string; email: string; role: string } | null;
  action: string;
  targetType?: string;
  targetId?: string;
  result: string;
  createdAt: string;
};

export function AuditLogs({ token }: { token: string }) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    fetch("/api/audit-logs", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        if (!response.ok) {
          setError(`Could not load logs (${response.status}).`);
          return;
        }
        setError("");
        setLogs(await response.json());
      })
      .catch(() => setError("Cannot reach the server."));
  }, [token, reloadCount]);

  return (
    <section>
      <h2>Audit logs</h2>
      <button onClick={() => setReloadCount((count) => count + 1)}>Refresh</button>
      {error && <p>{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Who</th>
            <th>Action</th>
            <th>Target</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log._id}>
              <td>{new Date(log.createdAt).toLocaleString()}</td>
              <td>{log.actorId?.email ?? "unknown"}</td>
              <td>{log.action}</td>
              <td>{log.targetId ? `${log.targetType} ${log.targetId}` : "-"}</td>
              <td>{log.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}