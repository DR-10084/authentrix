import { useState } from "react";
import { Login } from "./Login";
import { Approvals } from "./Approvals";
import { AuditLogs } from "./AuditLogs";

export default function App() {
  const [token, setToken] = useState("");
  const [tab, setTab] = useState("approvals");

  if (!token) {
    return <Login onLogin={setToken} />;
  }

  return (
    <main>
      <h1>Authentrix Admin</h1>
      <nav>
        <button className={tab === "approvals" ? "" : "idle"} onClick={() => setTab("approvals")}>
          Approvals
        </button>{" "}
        <button className={tab === "logs" ? "" : "idle"} onClick={() => setTab("logs")}>
          Audit logs
        </button>
      </nav>
      {tab === "approvals" ? <Approvals token={token} /> : <AuditLogs token={token} />}
      <button onClick={() => setToken("")}>Log out</button>
    </main>
  );
}