"use client";

import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string;
  title: string;
  notes?: string;
  category: "shoot" | "edit" | "deliver" | "plan";
  addedAt: number;
};

type TaskBucket = "pending" | "completed";

const STORAGE_KEY = "photography-dashboard-tasks";

const CATEGORY_LABEL: Record<Task["category"], string> = {
  shoot: "Shoot",
  edit: "Edit",
  deliver: "Deliver",
  plan: "Plan",
};

const CATEGORY_ACCENT: Record<Task["category"], string> = {
  shoot: "bg-amber-200 text-amber-900",
  edit: "bg-sky-200 text-sky-900",
  deliver: "bg-emerald-200 text-emerald-900",
  plan: "bg-rose-200 text-rose-900",
};

const initialPending: Task[] = [
  {
    id: "preset-1",
    title: "Sunset elopement scouting",
    notes: "Drive to Ridgecrest lookout before golden hour.",
    category: "plan",
    addedAt: Date.now() - 1000 * 60 * 60 * 18,
  },
  {
    id: "preset-2",
    title: "Cull Nora + Eli wedding",
    notes: "Shortlist 120 hero frames for proofing gallery.",
    category: "edit",
    addedAt: Date.now() - 1000 * 60 * 60 * 5,
  },
];

const initialCompleted: Task[] = [
  {
    id: "preset-3",
    title: "Deliver newborn session sneak peeks",
    notes: "Email gallery link + print guide to Chloe.",
    category: "deliver",
    addedAt: Date.now() - 1000 * 60 * 60 * 36,
  },
];

const emptyForm = {
  title: "",
  notes: "",
  category: "shoot" as Task["category"],
};

const getUUID = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
};

const readFromStorage = () => {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as {
      pending?: Task[];
      completed?: Task[];
    };
  } catch (error) {
    console.error("Failed to parse stored tasks", error);
    return null;
  }
};

export default function Home() {
  const [pending, setPending] = useState<Task[]>(() => {
    const snapshot = readFromStorage();
    return snapshot?.pending && snapshot.pending.length > 0
      ? snapshot.pending
      : initialPending;
  });
  const [completed, setCompleted] = useState<Task[]>(() => {
    const snapshot = readFromStorage();
    return snapshot?.completed && snapshot.completed.length > 0
      ? snapshot.completed
      : initialCompleted;
  });
  const [form, setForm] = useState(emptyForm);
  const [activeBucket, setActiveBucket] = useState<TaskBucket>("pending");

  useEffect(() => {
    const payload = JSON.stringify({ pending, completed });
    window.localStorage.setItem(STORAGE_KEY, payload);
  }, [pending, completed]);

  const completionRate = useMemo(() => {
    const total = pending.length + completed.length;
    if (total === 0) return 0;
    return Math.round((completed.length / total) * 100);
  }, [pending.length, completed.length]);

  const addTask = () => {
    if (!form.title.trim()) return;
    const newTask: Task = {
      id: getUUID(),
      title: form.title.trim(),
      notes: form.notes.trim() || undefined,
      category: form.category,
      addedAt: Date.now(),
    };
    setPending((prev) => [newTask, ...prev]);
    setForm(emptyForm);
    setActiveBucket("pending");
  };

  const moveTask = (taskId: string, target: TaskBucket) => {
    if (target === "completed") {
      setPending((prev) => {
        const next = prev.filter((task) => task.id !== taskId);
        const moved = prev.find((task) => task.id === taskId);
        if (!moved) return prev;
        setCompleted((existing) => [{ ...moved }, ...existing]);
        return next;
      });
      return;
    }

    setCompleted((prev) => {
      const next = prev.filter((task) => task.id !== taskId);
      const moved = prev.find((task) => task.id === taskId);
      if (!moved) return prev;
      setPending((existing) => [{ ...moved }, ...existing]);
      return next;
    });
  };

  const deleteTask = (taskId: string, bucket: TaskBucket) => {
    if (bucket === "pending") {
      setPending((prev) => prev.filter((task) => task.id !== taskId));
    } else {
      setCompleted((prev) => prev.filter((task) => task.id !== taskId));
    }
  };

  const currentList = activeBucket === "pending" ? pending : completed;

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-zinc-100">
      <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-12 px-6 py-12 md:px-12">
        <header className="grid gap-8 border-b border-white/5 pb-10 md:grid-cols-[1.25fr,1fr] md:items-end">
          <div className="space-y-6">
            <div>
              <p className="text-sm uppercase tracking-[0.6em] text-white/40">Portfolio Ops</p>
              <h1 className="mt-2 text-4xl font-light tracking-tight text-white md:text-5xl">
                Photography Workflow Dashboard
              </h1>
            </div>
            <p className="max-w-xl text-base text-white/60">
              Curate, edit, and deliver with intent. Track the sessions you are shaping and the
              stories already shared with clients, all from a calm control room built for focus.
            </p>
            <div className="flex flex-wrap gap-4">
              <MetricCard label="Tasks pending" value={pending.length} />
              <MetricCard label="Tasks completed" value={completed.length} />
              <MetricCard label="Completion" value={`${completionRate}%`} />
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 to-white/0 p-6 shadow-[0_40px_120px_-60px_rgba(0,0,0,0.8)]">
            <h2 className="text-sm uppercase tracking-[0.4em] text-white/50">Quick add</h2>
            <div className="mt-6 space-y-4">
              <input
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/10"
                placeholder="Task title"
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              />
              <textarea
                className="h-24 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/10"
                placeholder="Notes, client names, or reminders"
                value={form.notes}
                onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              />
              <div className="flex items-center gap-3">
                <label className="text-xs uppercase tracking-[0.3em] text-white/40">Category</label>
                <select
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/10"
                  value={form.category}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      category: event.target.value as Task["category"],
                    }))
                  }
                >
                  <option value="shoot">Shoot</option>
                  <option value="edit">Edit</option>
                  <option value="deliver">Deliver</option>
                  <option value="plan">Plan</option>
                </select>
                <button
                  type="button"
                  onClick={addTask}
                  className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white/90"
                >
                  Add task
                </button>
              </div>
            </div>
          </div>
        </header>

        <section className="grow rounded-3xl border border-white/10 bg-black/30 p-6 shadow-[0_60px_160px_-80px_rgba(0,0,0,0.9)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
            <nav className="flex gap-2">
              <TabButton
                label={`Tasks left (${pending.length})`}
                active={activeBucket === "pending"}
                onClick={() => setActiveBucket("pending")}
              />
              <TabButton
                label={`Tasks done (${completed.length})`}
                active={activeBucket === "completed"}
                onClick={() => setActiveBucket("completed")}
              />
            </nav>
            <span className="text-xs uppercase tracking-[0.4em] text-white/40">
              Updated {new Date().toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
          <div className="mt-6 grid gap-4">
            {currentList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-10 text-center text-sm text-white/50">
                No tasks here yet. Capture your next move above.
              </div>
            ) : (
              currentList.map((task) => (
                <article
                  key={task.id}
                  className="group flex items-start justify-between gap-6 rounded-2xl border border-white/5 bg-white/5 p-6 transition hover:border-white/20"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] ${CATEGORY_ACCENT[task.category]}`}
                      >
                        {CATEGORY_LABEL[task.category]}
                      </span>
                      <time className="text-xs text-white/40">
                        Added {new Date(task.addedAt).toLocaleString(undefined, {
                          hour: "numeric",
                          minute: "2-digit",
                          month: "short",
                          day: "numeric",
                        })}
                      </time>
                    </div>
                    <h3 className="text-lg font-medium text-white">{task.title}</h3>
                    {task.notes && (
                      <p className="max-w-xl text-sm leading-relaxed text-white/70">{task.notes}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 opacity-0 transition group-hover:opacity-100">
                    {activeBucket === "pending" ? (
                      <button
                        type="button"
                        onClick={() => moveTask(task.id, "completed")}
                        className="rounded-lg border border-white/20 px-3 py-2 text-sm text-white/80 transition hover:border-white hover:text-white"
                      >
                        Mark done
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => moveTask(task.id, "pending")}
                        className="rounded-lg border border-white/20 px-3 py-2 text-sm text-white/80 transition hover:border-white hover:text-white"
                      >
                        Reopen
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id, activeBucket)}
                      className="rounded-lg border border-white/20 px-3 py-2 text-sm text-white/50 transition hover:border-rose-400/60 hover:text-rose-200"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

type MetricCardProps = {
  label: string;
  value: string | number;
};

function MetricCard({ label, value }: MetricCardProps) {
  return (
    <div className="min-w-[150px] rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-4">
      <p className="text-xs uppercase tracking-[0.3em] text-white/50">{label}</p>
      <p className="mt-3 text-3xl font-light text-white">{value}</p>
    </div>
  );
}

type TabButtonProps = {
  label: string;
  active: boolean;
  onClick: () => void;
};

function TabButton({ label, active, onClick }: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium tracking-wide transition ${
        active
          ? "bg-white text-zinc-950 shadow-sm"
          : "bg-white/0 text-white/70 hover:bg-white/10 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}
