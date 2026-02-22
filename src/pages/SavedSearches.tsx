import { useState, useEffect, useRef } from "react";
import { Search, Trash2, Play, Plus, X, Check, BookmarkCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { SavedSearch } from "../types";
import { format } from "date-fns";
import { cn } from "../lib/utils";

const STAGE_OPTIONS = ["Seed", "Series A", "Series B", "Series C+", "Public"];

export default function SavedSearches() {
  const navigate = useNavigate();
  const [searches, setSearches] = useState<SavedSearch[]>(() => {
    const saved = localStorage.getItem("vc_scout_searches");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "1",
            name: "Series A SaaS in SF",
            query: "SaaS",
            filters: { stage: "Series A", location: "San Francisco" },
            createdAt: new Date().toISOString(),
          },
          {
            id: "2",
            name: "AI Seed Rounds",
            query: "AI",
            filters: { stage: "Seed" },
            createdAt: new Date().toISOString(),
          },
        ];
  });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newQuery, setNewQuery] = useState("");
  const [newStage, setNewStage] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [runConfirm, setRunConfirm] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("vc_scout_searches", JSON.stringify(searches));
  }, [searches]);

  useEffect(() => {
    if (showCreateForm) {
      setTimeout(() => nameRef.current?.focus(), 50);
    } else {
      setNewName("");
      setNewQuery("");
      setNewStage("");
    }
  }, [showCreateForm]);

  const handleRunSearch = (search: SavedSearch) => {
    const params = new URLSearchParams();
    if (search.query) params.set("q", search.query);
    if (search.filters.stage) params.set("stage", search.filters.stage);
    setRunConfirm(search.id);
    setTimeout(() => setRunConfirm(null), 1500);
    navigate(`/?${params.toString()}`);
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      setSearches(searches.filter((s) => s.id !== id));
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const handleCreate = () => {
    const name = newName.trim();
    if (!name || !newQuery.trim()) return;
    const newSearch: SavedSearch = {
      id: Date.now().toString(),
      name,
      query: newQuery.trim(),
      filters: newStage ? { stage: newStage } : {},
      createdAt: new Date().toISOString(),
    };
    setSearches([...searches, newSearch]);
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Saved Searches</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {searches.length} saved {searches.length === 1 ? "query" : "queries"} — click{" "}
            <Play className="w-2.5 h-2.5 inline" /> to run
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Save Search
        </button>
      </div>

      {/* Create search form */}
      {showCreateForm && (
        <div className="bg-white rounded-xl border border-indigo-200 p-4 shadow-sm ring-2 ring-indigo-50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">New Saved Search</span>
            <button onClick={() => setShowCreateForm(false)} className="text-slate-400 hover:text-slate-600 p-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Search name *</label>
              <input
                ref={nameRef}
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. AI Infra Series B"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Query keyword *</label>
              <input
                type="text"
                value={newQuery}
                onChange={(e) => setNewQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); }}
                placeholder="e.g. AI, SaaS, DevTools..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Stage filter</label>
              <select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 cursor-pointer"
              >
                <option value="">Any stage</option>
                {STAGE_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleCreate}
              disabled={!newName.trim() || !newQuery.trim()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <BookmarkCheck className="w-3.5 h-3.5" /> Save Search
            </button>
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Searches table */}
      {searches.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6 text-slate-400" />
          </div>
          <p className="font-medium text-slate-700">No saved searches</p>
          <p className="text-xs text-slate-400 mt-1">Save frequent queries to quickly re-run them.</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Save your first search
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Name</th>
                <th className="px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Query</th>
                <th className="px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Filters</th>
                <th className="px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Created</th>
                <th className="px-5 py-3 font-medium text-slate-500 text-right text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {searches.map((search) => (
                <tr key={search.id} className="hover:bg-slate-50/70 transition-colors group">
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-slate-900">{search.name}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                      "{search.query}"
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(search.filters).map(([key, value]) => (
                        <span
                          key={key}
                          className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-xs border border-indigo-100 font-medium"
                        >
                          {key}: {value}
                        </span>
                      ))}
                      {Object.keys(search.filters).length === 0 && (
                        <span className="text-xs text-slate-400">No filters</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">
                    {format(new Date(search.createdAt), "MMM d, yyyy")}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleRunSearch(search)}
                        title="Run this search"
                        className={cn(
                          "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                          runConfirm === search.id
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                            : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100"
                        )}
                      >
                        {runConfirm === search.id ? (
                          <><Check className="w-3 h-3" /> Running</>
                        ) : (
                          <><Play className="w-3 h-3" /> Run</>
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(search.id)}
                        title={deleteConfirm === search.id ? "Click again to confirm" : "Delete"}
                        className={cn(
                          "p-1.5 rounded-lg transition-colors",
                          deleteConfirm === search.id
                            ? "text-red-500 bg-red-50"
                            : "text-slate-300 hover:text-red-400 hover:bg-red-50"
                        )}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
