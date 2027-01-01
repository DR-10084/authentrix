import { useState } from "react";
import { Login } from "./Login";
import { Approvals } from "./Approvals";
import { AuditLogs } from "./AuditLogs";

export default function App() {
  const [token, setToken] = useState("");

  if (!token) {
    return <Login onLogin={setToken} />;
  }

  return (
    <main>
      
            <h1>Authentrix Admin</h1>
      <Approvals token={token} />
            <AuditLogs token={token} />
      <button onClick={() => setToken("")}>Log out</button>
    </main>
  );
}