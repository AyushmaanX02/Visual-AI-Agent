import { Activity } from "../hooks/useActivities";

const BACKEND_ORIGIN = "http://localhost:5000";

interface Props {
  activity: Activity;
  onDelete: (id: string) => void;
  onSelect: (activity: Activity) => void;
}

export default function ActivityCard({ activity, onDelete, onSelect }: Props) {
  let screenshotUrl: string | null = null;
  if (activity.screenshotPath) {
    screenshotUrl =
      activity.screenshotPath.startsWith("http://") ||
      activity.screenshotPath.startsWith("https://")
        ? activity.screenshotPath
        : `${BACKEND_ORIGIN}${activity.screenshotPath}`;
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden hover:border-emerald-600 transition-colors">
      <button
        onClick={() => onSelect(activity)}
        className="block w-full text-left"
      >
        <div className="aspect-video bg-slate-800 flex items-center justify-center overflow-hidden">
          {screenshotUrl ? (
            <img
              src={screenshotUrl}
              alt={activity.title || activity.url}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <span className="text-slate-600 text-xs">No screenshot</span>
          )}
        </div>
        <div className="p-3 space-y-1">
          <p className="text-sm font-medium truncate">
            {activity.title || activity.url}
          </p>
          <p className="text-xs text-slate-500 truncate">{activity.url}</p>
          <p className="text-xs text-slate-600">
            {new Date(activity.timestamp).toLocaleString()}
          </p>
          {activity.aiSummary && (
            <p className="text-xs text-emerald-400 line-clamp-2">
              {activity.aiSummary}
              {activity.aiConfidence != null && (
                <span className="text-slate-500"> ({activity.aiConfidence}%)</span>
              )}
            </p>
          )}
        </div>
      </button>
      <div className="px-3 pb-3">
        <button
          onClick={() => onDelete(activity._id)}
          className="text-xs text-red-400 hover:text-red-300"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
