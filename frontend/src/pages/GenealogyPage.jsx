import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Search, ArrowUp, Home, Loader2, GitBranch } from 'lucide-react';
import { Subtree } from '../components/dashboard/GenealogyTree';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const useIsDesktop = () => {
  const q = '(min-width: 1024px)';
  const [d, setD] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const h = (e) => setD(e.matches);
    m.addEventListener('change', h);
    return () => m.removeEventListener('change', h);
  }, []);
  return d;
};

const Stat = ({ label, value, tone, testId }) => (
  <div className="rounded-2xl border border-[#243244] bg-[#141E2B] p-4">
    <p className="text-[12px] font-semibold uppercase tracking-wider text-[#9AA7B7]">{label}</p>
    <p data-testid={testId} className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: tone }}>{value}</p>
  </div>
);

export default function GenealogyPage() {
  const isDesktop = useIsDesktop();
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const reqId = useRef(0);

  const load = useCallback(async (root) => {
    const id = ++reqId.current;
    setLoading(true); setError('');
    try {
      const { data: d } = await axios.get(`${API}/genealogy`, { params: root ? { root } : {}, withCredentials: true });
      if (id !== reqId.current) return false;
      setData(d);
      return true;
    } catch (e) {
      if (id === reqId.current) setError(e.response?.status === 404 ? 'Member not found in your genealogy' : 'Could not load the tree. Please try again.');
      return false;
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const open = async (id) => {
    const prev = data?.tree.member_id;
    if (await load(id)) setHistory((h) => [...h, prev]);
  };
  const up = async () => { const prev = history[history.length - 1]; if (await load(prev)) setHistory((h) => h.slice(0, -1)); };
  const home = () => { setHistory([]); load(); };
  const search = (e) => { e.preventDefault(); const id = query.trim().toUpperCase(); if (id) open(id); };

  const t = data?.tree;
  return (
    <div data-testid="genealogy-page" className="mx-auto max-w-[1200px] space-y-5 text-white">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="oz-eyebrow">Network</p>
          <h1 className="mt-2 flex items-center gap-2.5 text-3xl font-extrabold tracking-tight"><GitBranch className="h-7 w-7 text-[#00D68F]" /> Genealogy Tree</h1>
        </div>
        <form onSubmit={search} className="flex w-full gap-2 sm:w-auto" role="search">
          <label htmlFor="tree-search" className="sr-only">Find member by User ID</label>
          <input id="tree-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find User ID, e.g. OZO10012" data-testid="tree-search-input"
            className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-[#243244] bg-[#101722] px-4 text-base text-white placeholder:text-[#5f6d80] outline-none focus:border-[#00D68F]/60 sm:w-64" />
          <button type="submit" aria-label="Search" data-testid="tree-search-btn" className="oz-btn oz-btn-primary !min-h-[48px] !px-4"><Search className="h-5 w-5" /></button>
        </form>
      </div>

      {t && (
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Left" value={t.left_count} tone="#00D68F" testId="tree-left-count" />
          <Stat label="Right" value={t.right_count} tone="#00A8FF" testId="tree-right-count" />
          <Stat label="Total" value={t.left_count + t.right_count} tone="#fff" testId="tree-total-count" />
        </div>
      )}

      <section className="rounded-[20px] border border-[#243244] bg-[#101722] p-3 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#9AA7B7]">
            Viewing <span data-testid="tree-root-id" className="font-bold text-white">{t?.member_id || '—'}</span>
            {t && <span className="hidden sm:inline"> · tap a member to go deeper</span>}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={up} disabled={!history.length} data-testid="tree-up-btn" className="oz-btn oz-btn-ghost !min-h-[44px] !px-3.5 !text-sm disabled:opacity-40"><ArrowUp className="h-4 w-4" /> Back</button>
            <button type="button" onClick={home} disabled={!t || t.member_id === data.self_id} data-testid="tree-home-btn" className="oz-btn oz-btn-ghost !min-h-[44px] !px-3.5 !text-sm disabled:opacity-40"><Home className="h-4 w-4" /> My tree</button>
          </div>
        </div>
        {error && <p role="alert" data-testid="tree-error" className="mb-4 rounded-xl border border-[#FF5C7A]/40 bg-[#FF5C7A]/10 p-3 text-sm font-semibold text-[#FF8FA3]">{error}</p>}
        {loading && !t && <p className="flex items-center gap-2 py-10 text-sm text-[#9AA7B7]"><Loader2 className="h-4 w-4 animate-spin" /> Loading tree…</p>}
        {t && (
          <div data-testid="genealogy-tree" className={`transition-opacity duration-200 ${loading ? 'opacity-50' : 'opacity-100'}`}>
            <Subtree node={t} depth={0} maxDepth={isDesktop ? 3 : 2} rootId={t.member_id} selfId={data.self_id} onOpen={open} />
          </div>
        )}
      </section>
    </div>
  );
}
