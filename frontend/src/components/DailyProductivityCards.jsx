const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric'
});

function formatDate(dateValue) {
  const [year, month, day] = dateValue.split('-').map(Number);
  return dateFormatter.format(new Date(year, month - 1, day));
}

function getProductivityTone(percentage) {
  if (percentage > 80) {
    return {
      card: 'border-emerald-200 bg-emerald-50/80',
      progress: 'bg-emerald-500',
      label: 'text-emerald-700'
    };
  }

  if (percentage >= 40) {
    return {
      card: 'border-amber-200 bg-amber-50/80',
      progress: 'bg-amber-500',
      label: 'text-amber-700'
    };
  }

  return {
    card: 'border-rose-200 bg-rose-50/80',
    progress: 'bg-rose-500',
    label: 'text-rose-700'
  };
}

export default function DailyProductivityCards({ tasks, onToggleTask, onDeleteTask }) {
  if (!tasks || tasks.length === 0) {
    return <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-slate-500">No data available</p>;
  }

  const groupedTasks = tasks.reduce((accumulator, task) => {
    const currentGroup = accumulator.get(task.date) ?? [];
    currentGroup.push(task);
    accumulator.set(task.date, currentGroup);
    return accumulator;
  }, new Map());

  const daySummaries = Array.from(groupedTasks.entries())
    .map(([date, dayTasks]) => {
      const completedTasks = dayTasks.filter((task) => task.completed).length;
      const totalTasks = dayTasks.length;
      const productivity = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

      return {
        date,
        completedTasks,
        totalTasks,
        productivity,
        dayTasks
      };
    })
    .sort((left, right) => right.date.localeCompare(left.date));

  return (
    <div className="grid gap-4">
      {daySummaries.map(({ date, completedTasks, totalTasks, productivity, dayTasks }) => {
        const tone = getProductivityTone(productivity);
        const width = Math.min(Math.max(productivity, 0), 100);

        return (
          <article
            key={date}
            className={`day-card rounded-2xl border p-5 shadow-lg shadow-slate-900/5 ${tone.card}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">Day summary</p>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">{formatDate(date)}</h3>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${tone.label} bg-white/80`}>
                {productivity.toFixed(1)}%
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 text-sm text-slate-600">
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-xs uppercase tracking-wide text-slate-400">Total</div>
                <div className="mt-1 text-lg font-semibold text-slate-900">{totalTasks}</div>
              </div>
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-xs uppercase tracking-wide text-slate-400">Done</div>
                <div className="mt-1 text-lg font-semibold text-slate-900">{completedTasks}</div>
              </div>
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-xs uppercase tracking-wide text-slate-400">Open</div>
                <div className="mt-1 text-lg font-semibold text-slate-900">{totalTasks - completedTasks}</div>
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
                <span>Productivity</span>
                <span>{productivity.toFixed(1)}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/90">
                <div className={`h-full rounded-full transition-all duration-300 ${tone.progress}`} style={{ width: `${width}%` }} />
              </div>
            </div>

            <div className="mt-6">
              <p className="text-sm font-medium text-slate-500">Tasks</p>
              <ul className="day-task-list mt-3 list-none p-0">
                {dayTasks.map((task) => (
                  <li key={task.id} className={task.completed ? 'task day-task done' : 'task day-task'}>
                    <div className="task-copy">
                      <span className="task-title">{task.title}</span>
                    </div>
                    <div className="task-actions">
                      <button type="button" className="task-toggle" onClick={() => onToggleTask(task.id)}>
                        {task.completed ? 'Undo' : 'Done'}
                      </button>
                      <button type="button" className="task-delete" onClick={() => onDeleteTask(task.id)}>
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        );
      })}
    </div>
  );
}