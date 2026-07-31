import { useCallback, useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api/activity";

export interface Activity {
  _id: string;
  url: string;
  title: string;
  screenshotPath: string | null;
  timestamp: string;
  aiSummary: string | null;
  aiConfidence: number | null;
  createdAt: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface Filters {
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
}

export function useActivities(filters: Filters) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = useCallback(async () => {
    setError(null);
    try {
      // Only send non-empty filter params; add cache-buster timestamp
      const params: Record<string, string | number> = {
        _t: Date.now(), // cache buster — prevents 304 stale responses
      };
      if (filters.search) params.search = filters.search;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.page) params.page = filters.page;

      const { data } = await axios.get(API_BASE_URL, {
        params,
        headers: { "Cache-Control": "no-cache" },
      });
      setActivities(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError("Failed to load activities. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    setLoading(true);
    fetchActivities();
  }, [fetchActivities]);

  // Auto-refresh every 5 seconds to pick up new captured screenshots
  useEffect(() => {
    const interval = setInterval(() => {
      fetchActivities();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchActivities]);

  const deleteActivity = useCallback(async (id: string) => {
    await axios.delete(`${API_BASE_URL}/${id}`);
    setActivities((prev) => prev.filter((a) => a._id !== id));
  }, []);

  return { activities, pagination, loading, error, refetch: fetchActivities, deleteActivity };
}
