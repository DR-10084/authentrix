import { useEffect, useState } from "react";

type ApprovalRequest = {
  _id: string;
  operation: string;
  targetId: string;
  requestedBy: { name: string; email: string; role: string } | null;
  expiresAt: string;
};

export function Approvals({ token }: { token: string }) {
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [message, setMessage] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    fetch("/api/approval-requests", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        if (!response.ok) {
          const data: { error?: string } = await response.json();
          setMessage(data.error ?? `Could not load requests (${response.status}).`);
          return;
        }
        setRequests(await response.json());
      })
      .catch(() => setMessage("Cannot reach the server."));
  }, [token, reloadCount]);

  async function review(id: string, decision: "approve" | "reject") {
    if (!window.confirm(`Are you sure you want to ${decision} this request?`)) return;

    try {
      const response = await fetch(`/api/approval-requests/${id}/${decision}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setMessage(`Done: ${decision}.`);
      } else {
        const data: { error?: string } = await response.json();
        setMessage(`Could not ${decision}: ${data.error ?? response.status}`);
      }
      setReloadCount((count) => count + 1);
    } catch {
      setMessage("Cannot reach the server.");
    }
  }

  return (
    <section>
      <h2>Pending approvals</h2>
      {message && <p className={message.startsWith("Done") ? "notice" : "error"}>{message}</p>}
      {requests.length === 0 && <p>No pending requests.</p>}
      {requests.map((request) => (
        <div key={request._id}>
          <p>
            <b>{request.operation}</b> on record {request.targetId}
            <br />
            Requested by {request.requestedBy?.email ?? "unknown"}, expires{" "}
            {new Date(request.expiresAt).toLocaleString()}
          </p>
          <button onClick={() => review(request._id, "approve")}>Approve</button>
          <button onClick={() => review(request._id, "reject")}>Reject</button>
        </div>
      ))}
    </section>
  );
}