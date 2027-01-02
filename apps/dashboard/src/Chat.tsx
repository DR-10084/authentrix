import { useState, type FormEvent } from "react";
import Markdown from "react-markdown";
import "./Chat.css";

type ChatReply = { answer: string; toolsUsed: string[] };

export function Chat({ token }: { token: string }) {
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<ChatReply | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask(event: FormEvent) {
    event.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setReply(null);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });
      const data = await response.json();

      if (response.ok) {
        setReply(data);
      } else {
        setError(data.error ?? `Request failed (${response.status}).`);
      }
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <h2>Ask the assistant</h2>
      <form className="chat-form" onSubmit={ask}>
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Show me all customers"
          maxLength={1000}
        />
        <button disabled={loading}>{loading ? "Thinking..." : "Ask"}</button>
      </form>
      {error && <p className="error">{error}</p>}
      {reply && (
        <div className="chat-answer">
          <Markdown disallowedElements={["img"]}>{reply.answer}</Markdown>
          <div className="chat-tools">
            Tools used:
            {reply.toolsUsed.length === 0 && <span>none</span>}
            {reply.toolsUsed.map((tool, index) => (
              <span key={index}>{tool}</span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}