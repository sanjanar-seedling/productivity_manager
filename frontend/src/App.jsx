import { useEffect, useState } from 'react';
import DailyProductivityCards from './components/DailyProductivityCards';

function getTodayIsoDate() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60 * 1000);
  return localDate.toISOString().slice(0, 10);
}

const initialForm = { title: '', date: getTodayIsoDate() };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setLoading(true);

    try {
      const response = await fetch('/api/tasks');
      if (!response.ok) {
        throw new Error(`Failed to load tasks: ${response.status}`);
      }

      const taskData = await response.json();

      setTasks(taskData);
      setError('');
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const title = form.title.trim();
    const date = form.date.trim();
    if (!title) {
      setError('Enter a task title before saving.');
      return;
    }

    if (!date) {
      setError('Choose a date before saving.');
      return;
    }

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, taskDate: date })
      });

      if (!response.ok) {
        throw new Error(`Failed to create task: ${response.status}`);
      }

      setForm(initialForm);
      await loadTasks();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unexpected error');
    }
  }

  async function toggleTask(taskId) {
    try {
      const response = await fetch(`/api/tasks/${taskId}/toggle`, { method: 'PATCH' });
      if (!response.ok) {
        throw new Error(`Failed to update task: ${response.status}`);
      }

      await loadTasks();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unexpected error');
    }
  }

  async function deleteTask(taskId) {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error(`Failed to delete task: ${response.status}`);
      }

      await loadTasks();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unexpected error');
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-card">
        <p className="eyebrow">Productivity dashboard</p>
        <h1>Review productivity across every day.</h1>
        <p className="lede">
          Add tasks to any date and review daily productivity cards sorted from newest to oldest.
        </p>

        <section className="dashboard-panel" aria-label="Create task">
          <form className="task-form dashboard-form" onSubmit={handleSubmit}>
            <label className="field-label sr-only" htmlFor="task-title">
              Task title
            </label>
            <input
              id="task-title"
              type="text"
              value={form.title}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, title: event.target.value }))}
              placeholder="Add a new task"
              aria-label="Task title"
            />

            <label className="field-label sr-only" htmlFor="task-date">
              Task date
            </label>
            <input
              id="task-date"
              type="date"
              value={form.date}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, date: event.target.value }))}
              aria-label="Task date"
            />

            <button type="submit">Add task</button>
          </form>
        </section>

        {error ? <p className="status status-error">{error}</p> : null}
        {loading ? <p className="status">Loading tasks...</p> : null}
        {!loading ? (
          <DailyProductivityCards
            tasks={tasks.map((task) => ({
              id: task.id,
              title: task.title,
              date: task.taskDate,
              completed: task.completed
            }))}
            onToggleTask={toggleTask}
            onDeleteTask={deleteTask}
          />
        ) : null}
      </section>
    </main>
  );
}