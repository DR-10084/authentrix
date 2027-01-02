import { useEffect, useState } from "react";

type AuditLog = {
  _id: string;
  actorId?: { name: string; email: string; role: string } | null;
  action: string;
  targetType?: string;
  targetId?: string;
  route?: string;
  result: string;
  createdAt: string;
};

const labels: Record<string, string> = {
  "auth.login": "Logged in",
  "customer.list": "Viewed customer list",
  "customer.read": "Viewed a customer",
  "customer.delete": "Deleted a customer",
  "approval.create": "Requested approval",
  "approval.approve": "Approved a request",
  "approval.reject": "Rejected a request",
  "access.denied": "Opened a restricted page or action",
  "request.failed": "Request hit a server error",
};

function explain(log: AuditLog) {
  if (log.action === "access.denied") {
    return `The ${log.actorId?.role ?? "user's"} role is not allowed here: ${log.route ?? "route not recorded"}`;
  }
  if (log.action === "auth.login" && log.result === "denied") {
    return "Wrong email or password, or inactive account";
  }
  if (log.action === "approval.approve" && log.result === "denied") {
    return "You cannot approve your own request";
  }
  return log.route ?? (log.targetId ? `${log.targetType} ${log.targetId}` : "-");
}

export function AuditLogs({ token }: { token: string }) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    fetch("/api/audit-logs", { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        if (!response.ok) {
          setError(`Could not load logs (${response.status}). Only admins can see them.`);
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
            <th>What happened</th>
            <th>Details</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log._id}>
              <td>{new Date(log.createdAt).toLocaleString()}</td>
              <td>{log.actorId?.email ?? "unknown"}</td>
              <td>{labels[log.action] ?? log.action}</td>
              <td>{explain(log)}</td>
              <td className={log.result}>{log.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}