interface Props {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

export default function DateFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: Props) {
  const hasFilter = startDate || endDate;

  return (
    <div className="flex gap-2 items-center text-sm flex-wrap">
      <label className="text-slate-400">From</label>
      <input
        type="date"
        value={startDate}
        onChange={(e) => onStartDateChange(e.target.value)}
        className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      <label className="text-slate-400">To</label>
      <input
        type="date"
        value={endDate}
        onChange={(e) => onEndDateChange(e.target.value)}
        className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      {hasFilter && (
        <button
          onClick={() => {
            onStartDateChange("");
            onEndDateChange("");
          }}
          className="px-2 py-1 rounded-md text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
          title="Clear date filter"
        >
          ✕ Clear
        </button>
      )}
    </div>
  );
}
