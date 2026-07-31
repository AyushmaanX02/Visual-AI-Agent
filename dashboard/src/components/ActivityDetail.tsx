import { Activity } from "../hooks/useActivities";

const BACKEND_ORIGIN = "http://localhost:5000";

interface Props {
  activity: Activity;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export default function ActivityDetail({ activity, onClose, onDelete }: Props) {
  let screenshotUrl: string | null = null;
  if (activity.screenshotPath) {
    screenshotUrl =
      activity.screenshotPath.startsWith("http://") ||
      activity.screenshotPath.startsWith("https://")
        ? activity.screenshotPath
        : `${BACKEND_ORIGIN}${activity.screenshotPath}`;
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        {screenshotUrl && (
          <img src={screenshotUrl} alt={activity.title} className="w-full" />
        )}
        <div className="p-5 space-y-3">
          <h2 className="text-lg font-semibold">{activity.title || "Untitled"}</h2>
          <a
            href={activity.url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-emerald-400 break-all hover:underline"
          >
            {activity.url}
          </a>
          <p className="text-sm text-slate-400">
            {new Date(activity.timestamp).toLocaleString()}
          </p>
          {activity.aiSummary && (
            <div className="bg-slate-800 rounded-lg p-3">
              <p className="text-xs text-slate-500 mb-1">AI Summary</p>
              <p className="text-sm">{activity.aiSummary}</p>
              {activity.aiConfidence != null && (
                <p className="text-xs text-slate-500 mt-1">
                  Confidence: {activity.aiConfidence}%
                </p>
              )}
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                onDelete(activity._id);
                onClose();
              }}
              className="px-4 py-2 rounded-lg bg-red-600/20 text-red-400 text-sm hover:bg-red-600/30"
            >
              Delete
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 text-sm hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
