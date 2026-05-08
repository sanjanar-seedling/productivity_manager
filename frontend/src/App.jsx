import { useEffect, useMemo, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import ChatbotPanel from './components/ChatbotPanel';
import GroupedTaskBoard from './components/GroupedTaskBoard';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

function getTodayIsoDate() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60 * 1000);
  return localDate.toISOString().slice(0, 10);
}

const initialForm = { title: '', date: getTodayIsoDate() };

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric'
});

function formatDateLabel(dateValue) {
  if (!dateValue) {
    return 'No date';
  }

  const [year, month, day] = dateValue.split('-').map(Number);
  return dateFormatter.format(new Date(year, month - 1, day));
}

function toFixedHours(value) {
  return `${value.toFixed(1)}h`;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(() => {
    const storedPreference = localStorage.getItem('dashboard-theme');
    if (storedPreference) {
      return storedPreference === 'dark';
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('dashboard-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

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

  const analytics = useMemo(() => {
    const today = getTodayIsoDate();
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((task) => task.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    const overdueTasks = tasks.filter((task) => !task.completed && task.taskDate < today).length;
    const taskCompletionPercentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    const weeklyDates = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));

      const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000);
      return localDate.toISOString().slice(0, 10);
    });

    const weeklyProductivity = weeklyDates.map((date) => {
      const dayTasks = tasks.filter((task) => task.taskDate === date);
      const dayCompleted = dayTasks.filter((task) => task.completed).length;
      const total = dayTasks.length;
      const percentage = total === 0 ? 0 : Number(((dayCompleted / total) * 100).toFixed(1));
      const focusHours = Number((dayCompleted * 1.5 + Math.max(total - dayCompleted, 0) * 0.4).toFixed(1));

      return {
        date,
        label: formatDateLabel(date),
        percentage,
        focusHours
      };
    });

    const upcomingDeadlines = tasks
      .filter((task) => !task.completed)
      .sort((left, right) => left.taskDate.localeCompare(right.taskDate))
      .slice(0, 6);

    const todayFocusHours = weeklyProductivity.at(-1)?.focusHours ?? 0;

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      taskCompletionPercentage,
      weeklyProductivity,
      upcomingDeadlines,
      todayFocusHours
    };
  }, [tasks]);

  const chartAxisColor = darkMode ? 'rgba(226, 232, 240, 0.72)' : 'rgba(71, 85, 105, 0.88)';
  const chartGridColor = darkMode ? 'rgba(148, 163, 184, 0.18)' : 'rgba(148, 163, 184, 0.3)';

  const productivityData = {
    labels: analytics.weeklyProductivity.map((item) => item.label),
    datasets: [
      {
        label: 'Completion %',
        data: analytics.weeklyProductivity.map((item) => item.percentage),
        tension: 0.35,
        borderWidth: 2.5,
        borderColor: darkMode ? '#5eead4' : '#0f766e',
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: darkMode ? '#0f172a' : '#ffffff',
        pointBorderColor: darkMode ? '#2dd4bf' : '#115e59',
        backgroundColor: darkMode ? 'rgba(20, 184, 166, 0.14)' : 'rgba(13, 148, 136, 0.14)',
        fill: true
      }
    ]
  };

  const focusHoursData = {
    labels: analytics.weeklyProductivity.map((item) => item.label),
    datasets: [
      {
        label: 'Focus hours',
        data: analytics.weeklyProductivity.map((item) => item.focusHours),
        borderRadius: 8,
        backgroundColor: darkMode ? 'rgba(250, 204, 21, 0.8)' : 'rgba(202, 138, 4, 0.8)'
      }
    ]
  };

  const completionBreakdownData = {
    labels: ['Completed', 'Pending', 'Overdue'],
    datasets: [
      {
        data: [analytics.completedTasks, analytics.pendingTasks, analytics.overdueTasks],
        borderWidth: 0,
        backgroundColor: darkMode
          ? ['#34d399', '#60a5fa', '#f97316']
          : ['#059669', '#2563eb', '#ea580c']
      }
    ]
  };

  const lineChartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: chartAxisColor,
          font: { family: 'Manrope, sans-serif' }
        }
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { color: chartAxisColor, callback: (value) => `${value}%` },
        grid: { color: chartGridColor }
      },
      x: {
        ticks: { color: chartAxisColor },
        grid: { color: chartGridColor }
      }
    }
  };

  const barChartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: chartAxisColor,
          font: { family: 'Manrope, sans-serif' }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: chartAxisColor,
          callback: (value) => `${value}h`
        },
        grid: { color: chartGridColor }
      },
      x: {
        ticks: { color: chartAxisColor },
        grid: { display: false }
      }
    }
  };

  const doughnutOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: chartAxisColor,
          boxWidth: 12,
          padding: 16,
          font: { family: 'Manrope, sans-serif' }
        }
      }
    },
    cutout: '72%'
  };

  return (
    <main className="dashboard-bg min-h-screen px-4 py-6 text-slate-900 dark:text-slate-100 sm:px-6 lg:px-10 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="glass-panel fade-rise flex flex-col gap-4 rounded-3xl p-5 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700 dark:text-teal-200">Personal productivity manager</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Modern Productivity Dashboard</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Plan, track, and analyze your week with task performance, focus hours, and upcoming deadlines.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDarkMode((current) => !current)}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {darkMode ? 'Switch to Light' : 'Switch to Dark'}
          </button>
        </header>

        <section className="glass-panel fade-rise rounded-3xl p-5 sm:p-6" aria-label="Create task">
          <form className="grid gap-3 sm:grid-cols-[1fr_180px_auto]" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="task-title">
              Task title
            </label>
            <input
              id="task-title"
              type="text"
              value={form.title}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, title: event.target.value }))}
              placeholder="What is your next priority?"
              className="rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm outline-none ring-teal-500 transition placeholder:text-slate-400 focus:ring-2 dark:border-slate-700 dark:bg-slate-900 dark:placeholder:text-slate-500"
              aria-label="Task title"
            />

            <label className="sr-only" htmlFor="task-date">
              Task date
            </label>
            <input
              id="task-date"
              type="date"
              value={form.date}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, date: event.target.value }))}
              className="rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm outline-none ring-teal-500 transition focus:ring-2 dark:border-slate-700 dark:bg-slate-900"
              aria-label="Task date"
            />

            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-teal-600"
            >
              Add task
            </button>
          </form>
          {error ? <p className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p> : null}
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <article className="metric-card fade-rise">
            <p>Total tasks</p>
            <h2>{analytics.totalTasks}</h2>
          </article>
          <article className="metric-card fade-rise" style={{ animationDelay: '70ms' }}>
            <p>Completed tasks</p>
            <h2>{analytics.completedTasks}</h2>
          </article>
          <article className="metric-card fade-rise" style={{ animationDelay: '140ms' }}>
            <p>Pending tasks</p>
            <h2>{analytics.pendingTasks}</h2>
          </article>
          <article className="metric-card fade-rise" style={{ animationDelay: '210ms' }}>
            <p>Overdue tasks</p>
            <h2>{analytics.overdueTasks}</h2>
          </article>
          <article className="metric-card fade-rise" style={{ animationDelay: '280ms' }}>
            <p>Task completion</p>
            <h2>{analytics.taskCompletionPercentage}%</h2>
          </article>
        </section>

        <section className="grid gap-5 xl:grid-cols-3">
          <article className="section-card fade-rise xl:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Weekly productivity graph</h3>
              <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-300">Last 7 days</span>
            </div>
            <div className="h-64">
              <Line data={productivityData} options={lineChartOptions} />
            </div>
          </article>

          <article className="section-card fade-rise">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Task completion percentage</h3>
              <span className="text-2xl font-bold text-teal-700 dark:text-teal-300">{analytics.taskCompletionPercentage}%</span>
            </div>
            <div className="h-64">
              <Doughnut data={completionBreakdownData} options={doughnutOptions} />
            </div>
          </article>
        </section>

        <section className="grid gap-5 lg:grid-cols-5">
          <article className="section-card fade-rise lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Daily focus hours</h3>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                Today: {toFixedHours(analytics.todayFocusHours)}
              </span>
            </div>
            <div className="h-64">
              <Bar data={focusHoursData} options={barChartOptions} />
            </div>
          </article>

          <article className="section-card fade-rise lg:col-span-2">
            <h3 className="text-lg font-semibold">Upcoming deadlines</h3>
            <ul className="mt-4 space-y-2">
              {analytics.upcomingDeadlines.length === 0 ? (
                <li className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No pending tasks. Great momentum.
                </li>
              ) : (
                analytics.upcomingDeadlines.map((task) => {
                  const isOverdue = task.taskDate < getTodayIsoDate();

                  return (
                    <li
                      key={task.id}
                      className="rounded-xl border border-slate-200 bg-white/70 p-3 dark:border-slate-700 dark:bg-slate-900/70"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">{task.title}</p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDateLabel(task.taskDate)}</p>
                        </div>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-semibold ${
                            isOverdue
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                          }`}
                        >
                          {isOverdue ? 'Overdue' : 'Upcoming'}
                        </span>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          </article>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <section className="section-card fade-rise lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4">Advanced Task Grouping</h3>
            <GroupedTaskBoard />
          </section>

          <ChatbotPanel />
        </section>
      </div>
    </main>
  );
}