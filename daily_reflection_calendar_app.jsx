import React, { useEffect, useState } from "react";

// Types
interface Reflection {
  id: string;
  createdAt: string; // ISO string for when entry created
  reflectionDate: string; // yyyy-mm-dd for the day being reflected on
  text: string;
  action: string;
  reviewDate: string; // yyyy-mm-dd
}

const STORAGE_KEY = "daily_reflection_calendar_entries_v1";

const getToday = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const endOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

function generateCalendarGrid(currentMonth: Date) {
  const start = startOfMonth(currentMonth);
  const end = endOfMonth(currentMonth);

  const startDay = start.getDay(); // 0-6, Sun-Sat
  const totalDays = end.getDate();

  const days: (Date | null)[] = [];

  // Leading empty cells
  for (let i = 0; i < startDay; i++) {
    days.push(null);
  }

  // Actual days
  for (let d = 1; d <= totalDays; d++) {
    days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d));
  }

  // Pad to full weeks (multiples of 7)
  while (days.length % 7 !== 0) {
    days.push(null);
  }

  return days;
}

const DailyReflectionApp: React.FC = () => {
  const [entries, setEntries] = useState<Reflection[]>([]);

  const [reflectionText, setReflectionText] = useState("");
  const [actionText, setActionText] = useState("");
  const [reflectionDate, setReflectionDate] = useState(getToday());
  const [reviewDate, setReviewDate] = useState(getToday());

  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(getToday());

  // Load from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: Reflection[] = JSON.parse(raw);
        setEntries(parsed);
      }
    } catch (e) {
      console.error("Failed to load reflections", e);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (e) {
      console.error("Failed to save reflections", e);
    }
  }, [entries]);

  const handleSave = () => {
    if (!reflectionText.trim() && !actionText.trim()) return;

    const newEntry: Reflection = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      reflectionDate,
      text: reflectionText.trim(),
      action: actionText.trim(),
      reviewDate,
    };

    setEntries((prev) => [newEntry, ...prev]);
    setReflectionText("");
    setActionText("");
    setReflectionDate(getToday());
    setReviewDate(getToday());
    setSelectedDate(reviewDate || reflectionDate);
  };

  const hasDataForDate = (dateStr: string) => {
    return entries.some(
      (e) => e.reflectionDate === dateStr || e.reviewDate === dateStr
    );
  };

  const formatDateLabel = (dateStr: string) => {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const selectedEntries = entries.filter(
    (e) => e.reflectionDate === selectedDate || e.reviewDate === selectedDate
  );

  const changeMonth = (offset: number) => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  };

  const calendarDays = generateCalendarGrid(currentMonth);

  const isSameDay = (a: Date, dateStr: string) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    return (
      a.getFullYear() === y &&
      a.getMonth() + 1 === m &&
      a.getDate() === d
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl mx-auto space-y-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Daily Reflection Hub</h1>
          <p className="text-sm text-slate-300">
            Capture today&apos;s reflection, choose an action, and schedule a review. Everything is kept in your browser.
          </p>
        </header>

        {/* Input area */}
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 shadow-md shadow-slate-950/40 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-medium text-slate-200">
                  Reflection for
                </label>
                <input
                  type="date"
                  className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/70"
                  value={reflectionDate}
                  onChange={(e) => setReflectionDate(e.target.value)}
                />
              </div>
              <textarea
                className="mt-1 w-full resize-none rounded-2xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm min-h-[140px] focus:outline-none focus:ring-2 focus:ring-sky-500/70"
                placeholder="What stood out about today? What did you learn, notice, or feel?"
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
              />
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 shadow-md shadow-slate-950/40 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-200">
                  What action will I take?
                </label>
                <textarea
                  className="w-full resize-none rounded-2xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm min-h-[80px] focus:outline-none focus:ring-2 focus:ring-emerald-500/70"
                  placeholder="Turn your reflection into one concrete action..."
                  value={actionText}
                  onChange={(e) => setActionText(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 justify-between">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-300 uppercase tracking-wide">
                    When will I review?
                  </label>
                  <input
                    type="date"
                    className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/70"
                    value={reviewDate}
                    onChange={(e) => setReviewDate(e.target.value)}
                  />
                </div>

                <button
                  onClick={handleSave}
                  className="inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={!reflectionText.trim() && !actionText.trim()}
                >
                  Save reflection
                </button>
              </div>
            </div>
          </div>

          {/* Calendar + selected day details */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 shadow-md shadow-slate-950/40 flex flex-col gap-4">
            {/* Calendar header */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => changeMonth(-1)}
                className="rounded-full border border-slate-700 px-2 py-1 text-xs hover:bg-slate-800"
              >
                ◀
              </button>
              <div className="text-sm font-medium text-slate-100">
                {currentMonth.toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </div>
              <button
                onClick={() => changeMonth(1)}
                className="rounded-full border border-slate-700 px-2 py-1 text-xs hover:bg-slate-800"
              >
                ▶
              </button>
            </div>

            {/* Weekday labels */}
            <div className="grid grid-cols-7 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="text-center py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1 text-xs">
              {calendarDays.map((day, idx) => {
                if (!day) {
                  return <div key={idx} className="h-9" />;
                }

                const yyyy = day.getFullYear();
                const mm = String(day.getMonth() + 1).padStart(2, "0");
                const dd = String(day.getDate()).padStart(2, "0");
                const dateStr = `${yyyy}-${mm}-${dd}`;
                const isSelected = dateStr === selectedDate;
                const hasData = hasDataForDate(dateStr);

                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedDate(dateStr)}
                    className={[
                      "relative h-9 rounded-xl border flex items-center justify-center transition-all",
                      isSelected
                        ? "border-sky-400 bg-sky-500/20 text-sky-50 shadow-md shadow-sky-500/30"
                        : "border-slate-800 bg-slate-950/60 text-slate-100 hover:border-sky-500/60 hover:bg-slate-900",
                    ].join(" ")}
                  >
                    <span className="text-[11px] font-medium">{day.getDate()}</span>
                    {hasData && (
                      <span className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected day summary */}
            <div className="mt-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 space-y-2 max-h-64 overflow-y-auto">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
                    {selectedEntries.length > 0 ? "Reflections & actions" : "No entries yet"}
                  </p>
                  <p className="text-sm text-slate-100">{formatDateLabel(selectedDate)}</p>
                </div>
                <button
                  onClick={() => {
                    const today = getToday();
                    setSelectedDate(today);
                    setCurrentMonth(new Date());
                  }}
                  className="text-[11px] px-2 py-1 rounded-full border border-slate-700 hover:bg-slate-800 text-slate-200"
                >
                  Today
                </button>
              </div>

              {selectedEntries.length === 0 && (
                <p className="text-xs text-slate-400 mt-1">
                  Click any day in the calendar or save a new reflection to see it here.
                </p>
              )}

              <ul className="space-y-2">
                {selectedEntries.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-300">
                        Reflection
                        <span className="px-1.5 py-0.5 rounded-full bg-slate-950/80 border border-slate-700 text-[10px]">
                          {formatDateLabel(entry.reflectionDate)}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                        Review:
                        <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/40">
                          {formatDateLabel(entry.reviewDate)}
                        </span>
                      </span>
                    </div>
                    {entry.text && (
                      <p className="mt-1 text-slate-100 whitespace-pre-wrap leading-snug">
                        {entry.text}
                      </p>
                    )}
                    {entry.action && (
                      <div className="mt-1 border-t border-slate-800 pt-1">
                        <p className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wide mb-0.5">
                          Action
                        </p>
                        <p className="text-slate-100 whitespace-pre-wrap leading-snug">
                          {entry.action}
                        </p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* History list */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 shadow-md shadow-slate-950/40">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-100">Recent reflections</h2>
            <p className="text-[11px] text-slate-400">
              Stored locally in your browser
            </p>
          </div>
          {entries.length === 0 ? (
            <p className="text-xs text-slate-400">
              Once you save a few reflections, they&apos;ll appear here as a quick history.
            </p>
          ) : (
            <ul className="space-y-2 max-h-64 overflow-y-auto text-xs">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 cursor-pointer hover:border-sky-500/70 hover:bg-slate-900/90 transition-colors"
                  onClick={() => {
                    setSelectedDate(entry.reviewDate || entry.reflectionDate);
                    const d = new Date(entry.reviewDate || entry.reflectionDate + "T00:00:00");
                    setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-semibold text-slate-200">
                        {formatDateLabel(entry.reflectionDate)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Review: {formatDateLabel(entry.reviewDate)}
                      </span>
                    </div>
                    {entry.action && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/50 text-[10px] text-emerald-200">
                        Action saved
                      </span>
                    )}
                  </div>
                  {entry.text && (
                    <p className="line-clamp-2 text-slate-100 text-[11px]">
                      {entry.text}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default DailyReflectionApp;
