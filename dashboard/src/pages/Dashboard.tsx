import { useState } from "react";
import { useActivities, Activity } from "../hooks/useActivities";
import SearchBar from "../components/SearchBar";
import DateFilter from "../components/DateFilter";
import ActivityCard from "../components/ActivityCard";
import ActivityDetail from "../components/ActivityDetail";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selected, setSelected] = useState<Activity | null>(null);
  const [page, setPage] = useState(1);

  const { activities, pagination, loading, error, refetch, deleteActivity } =
    useActivities({ search, startDate, endDate, page });

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Visual AI Agent — Dashboard</h1>
          <p className="text-sm text-slate-500">
            Browsing activity, screenshots, and AI-generated summaries
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-slate-500">
            Auto-refreshing every 5s
          </span>
          <button
            onClick={() => refetch()}
            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium transition-colors"
          >
            ↻ Refresh Now
          </button>
        </div>
      </header>

      <div className="flex flex-wrap gap-4 items-center mb-6">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} />
        <DateFilter
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={(v) => { setStartDate(v); setPage(1); }}
          onEndDateChange={(v) => { setEndDate(v); setPage(1); }}
        />
      </div>

      {loading && activities.length === 0 && (
        <p className="text-slate-500">Loading...</p>
      )}
      {error && <p className="text-red-400">{error}</p>}

      {!loading && !error && activities.length === 0 && (
        <div className="text-center py-16">
          <p className="text-slate-400 text-lg mb-2">No activity recorded yet.</p>
          <p className="text-slate-600 text-sm">
            Enable monitoring via the Chrome extension, then open any website to start capturing.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {activities.map((activity) => (
          <ActivityCard
            key={activity._id}
            activity={activity}
            onDelete={deleteActivity}
            onSelect={setSelected}
          />
        ))}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 rounded bg-slate-800 disabled:opacity-40 text-sm"
          >
            Prev
          </button>
          <span className="text-sm text-slate-400 px-2 py-1">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 rounded bg-slate-800 disabled:opacity-40 text-sm"
          >
            Next
          </button>
        </div>
      )}

      {selected && (
        <ActivityDetail
          activity={selected}
          onClose={() => setSelected(null)}
          onDelete={deleteActivity}
        />
      )}
    </div>
  );
}
