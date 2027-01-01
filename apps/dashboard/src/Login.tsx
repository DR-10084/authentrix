import { useState, type SyntheticEvent } from "react";

export function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        setError("Login failed. Check your email and password.");
        return;
      }

      const data: { token: string } = await response.json();
      onLogin(data.token);
    } catch {
      setError("Cannot reach the server.");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Authentrix Admin</h1>
      <p>
        <input type="email" placeholder="Email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
      </p>
      <p>
        <input type="password" placeholder="Password" required
          value={password} onChange={(e) => setPassword(e.target.value)} />
      </p>
      <button type="submit">Log in</button>
      {error && <p>{error}</p>}
    </form>
  );
}