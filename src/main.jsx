import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadTasks() {
    try {
      const response = await fetch("/api/tasks");
      if (!response.ok) throw new Error("Could not load tasks");
      setTasks(await response.json());
      setError("");
    } catch {
      setError("Cannot reach the backend. Check that the backend Pod is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTasks(); }, []);

  async function addTask(event) {
    event.preventDefault();
    if (!title.trim()) return;
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (response.ok) {
      setTitle("");
      await loadTasks();
    } else {
      setError("Could not add the task.");
    }
  }

  async function toggleTask(task) {
    const response = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    });
    if (response.ok) await loadTasks();
  }

  async function deleteTask(task) {
    const response = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
    if (response.ok) await loadTasks();
  }

  const remaining = tasks.filter((task) => !task.completed).length;

  return (
    <main className="page">
      <section className="app">
        <div className="eyebrow">A SMALL GITOPS PROJECT</div>
        <h1>Task Manager</h1>
        <p className="subtitle">A simple app deployed with Kubernetes and Argo CD.</p>

        <form onSubmit={addTask} className="add-form">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to be done?"
            aria-label="New task"
          />
          <button type="submit">Add task</button>
        </form>

        <div className="summary">
          <strong>{remaining}</strong> remaining <span>·</span> {tasks.length} total
        </div>

        {error && <div className="error">{error}</div>}
        {loading ? <p>Loading tasks…</p> : (
          <ul className="tasks">
            {tasks.map((task) => (
              <li key={task.id} className={task.completed ? "completed" : ""}>
                <label>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                  />
                  <span>{task.title}</span>
                </label>
                <button className="delete" onClick={() => deleteTask(task)} aria-label={`Delete ${task.title}`}>×</button>
              </li>
            ))}
          </ul>
        )}
        <footer>Frontend: React · Backend: Flask · GitOps: Argo CD</footer>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
