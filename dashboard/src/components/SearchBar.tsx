interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: Props) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search by website or title..."
      className="w-full max-w-md px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
    />
  );
}
