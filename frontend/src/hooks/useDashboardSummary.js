import { useEffect, useState } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function useDashboardSummary() {
  const [state, setState] = useState({ data: null, error: "" });
  useEffect(() => {
    axios.get(`${API}/dashboard/summary`, { withCredentials: true })
      .then((r) => setState({ data: r.data, error: "" }))
      .catch(() => setState({ data: null, error: "Could not load your statistics. Please refresh." }));
  }, []);
  return state;
}

export const formatINR = (paise) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format((paise || 0) / 100);
