import { useEffect, useState } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function useSponsorCheck(sponsorId) {
  const [state, setState] = useState({ status: "idle", name: "" });

  useEffect(() => {
    const id = sponsorId.trim().toUpperCase();
    if (id.length < 4) { setState({ status: "idle", name: "" }); return; }
    setState({ status: "checking", name: "" });
    const t = setTimeout(async () => {
      try {
        const { data } = await axios.get(`${API}/auth/sponsor/${encodeURIComponent(id)}`);
        setState({ status: "valid", name: data.name });
      } catch {
        setState({ status: "invalid", name: "" });
      }
    }, 450);
    return () => clearTimeout(t);
  }, [sponsorId]);

  return state;
}
