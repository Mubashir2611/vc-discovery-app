import { useState, useEffect, useRef } from "react";
import { Plus, Trash2, FileJson, FileSpreadsheet, List as ListIcon, X, Check } from "lucide-react";
import { List, MOCK_COMPANIES } from "../types";
import { getCompanies } from "../lib/store";
import { format } from "date-fns";
import { cn } from "../lib/utils";

export default function Lists() {
  const [lists, setLists] = useState<List[]>(() => {
    const saved = localStorage.getItem("vc_scout_lists");
    return saved
      ? JSON.parse(saved)
      : [
          { id: "1", name: "SaaS Watchlist", companyIds: ["1", "2", "4", "8"], createdAt: new Date().toISOString() },
          { id: "2", name: "AI Infrastructure", companyIds: ["3", "6", "7"], createdAt: new Date().toISOString() },
        ];
  });
  const [companies, setCompanies] = useState(MOCK_COMPANIES);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCompanies(getCompanies());
  }, []);

  useEffect(() => {
    localStorage.setItem("vc_scout_lists", JSON.stringify(lists));
  }, [lists]);

  useEffect(() => {
    if (showCreateForm) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setNewListName("");
    }
  }, [showCreateForm]);

  const handleCreate = () => {
    const name = newListName.trim();
    if (!name) return;
    const newList: List = {
      id: Date.now().toString(),
      name,
      companyIds: [],
      createdAt: new Date().toISOString(),
    };
    setLists([...lists, newList]);
    setNewListName("");
    setShowCreateForm(false);
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      setLists(lists.filter((l) => l.id !== id));
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const exportList = (list: List, fmt: "json" | "csv") => {
    const listCompanies = companies.filter((c) => list.companyIds.includes(c.id));
    let content = "";
    let type = "";
    let ext = "";

    if (fmt === "json") {
      content = JSON.stringify(listCompanies, null, 2);
      type = "application/json";
      ext = "json";
    } else {
      const headers = ["Name", "Domain", "Stage", "Funding", "Location", "Tags"];
      const rows = listCompanies.map((c) =>
        [c.name, c.domain, c.stage, c.fundingTotal, c.location, `"${c.tags.join(", ")}"`].join(",")
      );
      content = [headers.join(","), ...rows].join("\n");
      type = "text/csv";
      ext = "csv";
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${list.name.toLowerCase().replace(/\s+/g, "-")}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getListCompanies = (list: List) =>
    companies.filter((c) => list.companyIds.includes(c.id));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Lists</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {lists.length} {lists.length === 1 ? "list" : "lists"} &middot;{" "}
            {lists.reduce((acc, l) => acc + l.companyIds.length, 0)} companies tracked
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Create List
        </button>
      </div>

      {/* Create list inline form */}
      {showCreateForm && (
        <div className="bg-white rounded-xl border border-indigo-200 p-4 shadow-sm flex items-center gap-3 ring-2 ring-indigo-50">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
            <ListIcon className="w-4 h-4 text-indigo-600" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreate();
              if (e.key === "Escape") setShowCreateForm(false);
            }}
            placeholder="List name..."
            className="flex-1 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button
            onClick={handleCreate}
            disabled={!newListName.trim()}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <Check className="w-3 h-3" /> Create
          </button>
          <button
            onClick={() => setShowCreateForm(false)}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Lists grid */}
      {lists.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
            <ListIcon className="w-6 h-6 text-slate-400" />
          </div>
          <p className="font-medium text-slate-700">No lists yet</p>
          <p className="text-xs text-slate-400 mt-1">Create a list to organize your pipeline companies.</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Create your first list
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {lists.map((list) => {
            const listCompanies = getListCompanies(list);
            const isDeleting = deleteConfirm === list.id;
            return (
              <div
                key={list.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                {/* Card header */}
                <div className="p-5 flex-1">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-semibold text-slate-900">{list.name}</h3>
                    <button
                      onClick={() => handleDelete(list.id)}
                      title={isDeleting ? "Click again to confirm delete" : "Delete list"}
                      className={cn(
                        "p-1 rounded-lg transition-colors shrink-0",
                        isDeleting
                          ? "text-red-500 bg-red-50 hover:bg-red-100"
                          : "text-slate-300 hover:text-red-400 hover:bg-red-50"
                      )}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {isDeleting && (
                    <p className="text-xs text-red-500 mb-3">Click trash again to confirm deletion</p>
                  )}

                  <div className="text-xs text-slate-400 mb-4">
                    {listCompanies.length} {listCompanies.length === 1 ? "company" : "companies"} &middot;{" "}
                    Created {format(new Date(list.createdAt), "MMM d, yyyy")}
                  </div>

                  {/* Company avatars */}
                  {listCompanies.length > 0 ? (
                    <div className="space-y-1.5">
                      {listCompanies.slice(0, 3).map((c) => (
                        <div key={c.id} className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            {c.logoUrl ? (
                              <img
                                src={c.logoUrl}
                                alt={c.name}
                                className="w-full h-full object-contain p-0.5"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = "none";
                                }}
                              />
                            ) : (
                              <span className="text-[8px] font-bold text-slate-400">{c.name[0]}</span>
                            )}
                          </div>
                          <span className="text-xs text-slate-600 truncate">{c.name}</span>
                          <span className="text-[10px] text-slate-400 ml-auto shrink-0">{c.stage}</span>
                        </div>
                      ))}
                      {listCompanies.length > 3 && (
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <div className="w-5 h-5 rounded bg-slate-100 border border-slate-200 flex items-center justify-center">
                            <span className="text-[8px] font-medium">+{listCompanies.length - 3}</span>
                          </div>
                          <span>{listCompanies.length - 3} more</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                      <Plus className="w-3.5 h-3.5 text-slate-300" />
                      <span className="text-xs text-slate-400">No companies yet — add from profiles</span>
                    </div>
                  )}
                </div>

                {/* Card footer */}
                <div className="px-5 py-3 border-t border-slate-100 flex items-center gap-2 bg-slate-50/50 rounded-b-xl">
                  <button
                    onClick={() => exportList(list, "csv")}
                    disabled={listCompanies.length === 0}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded-lg text-xs font-medium transition-colors border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <FileSpreadsheet className="w-3 h-3" /> CSV
                  </button>
                  <button
                    onClick={() => exportList(list, "json")}
                    disabled={listCompanies.length === 0}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded-lg text-xs font-medium transition-colors border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <FileJson className="w-3 h-3" /> JSON
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
