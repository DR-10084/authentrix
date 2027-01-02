import { useState } from "react";
import { Login } from "./Login";
import { Approvals } from "./Approvals";
import { AuditLogs } from "./AuditLogs";
import { Chat } from "./Chat";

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
        </button>{" "}
        <button className={tab === "chat" ? "" : "idle"} onClick={() => setTab("chat")}>
          Chat
        </button>
      </nav>
      {tab === "approvals" && <Approvals token={token} />}
      {tab === "logs" && <AuditLogs token={token} />}
      {tab === "chat" && <Chat token={token} />}
      <button onClick={() => setToken("")}>Log out</button>
    </main>
  );
}