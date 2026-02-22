import { useState, useEffect, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search, Filter, ArrowUpDown, ArrowUp, ArrowDown,
  Plus, ChevronLeft, ChevronRight, X, SlidersHorizontal
} from "lucide-react";
import { Company } from "../types";
import { getCompanies, addCompany } from "../lib/store";
import { cn } from "../lib/utils";

const PAGE_SIZE = 6;

const STAGE_COLORS: Record<string, string> = {
  "Seed": "bg-sky-50 text-sky-700 border-sky-100",
  "Series A": "bg-blue-50 text-blue-700 border-blue-100",
  "Series B": "bg-indigo-50 text-indigo-700 border-indigo-100",
  "Series C+": "bg-violet-50 text-violet-700 border-violet-100",
  "Public": "bg-emerald-50 text-emerald-700 border-emerald-100",
};

const STAGES = ["Seed", "Series A", "Series B", "Series C+", "Public"] as const;

const EMPTY_FORM = {
  name: "",
  domain: "",
  description: "",
  foundedYear: "",
  location: "",
  stage: "Seed" as Company["stage"],
  fundingTotal: "",
  tags: "",
};

export default function Companies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const firstInputRef = useRef<HTMLInputElement>(null);

  const search = searchParams.get("q") ?? "";
  const stageFilter = searchParams.get("stage") ?? "";
  const sectorFilter = searchParams.get("sector") ?? "";
  const sortField = (searchParams.get("sort") as keyof Company) ?? "name";
  const sortDir = (searchParams.get("dir") as "asc" | "desc") ?? "asc";
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  useEffect(() => {
    setCompanies(getCompanies());
  }, []);

  // Focus first input when modal opens
  useEffect(() => {
    if (showAddModal) {
      setTimeout(() => firstInputRef.current?.focus(), 50);
    }
  }, [showAddModal]);

  const setParam = (key: string, value: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      if (key !== "page") next.set("page", "1");
      return next;
    });
  };

  const handleSort = (field: keyof Company) => {
    if (sortField === field) {
      setParam("dir", sortDir === "asc" ? "desc" : "asc");
    } else {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set("sort", field as string);
        next.set("dir", "asc");
        next.set("page", "1");
        return next;
      });
    }
  };

  const handleOpenAdd = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setShowAddModal(true);
  };

  const handleAddCompany = () => {
    if (!form.name.trim()) { setFormError("Company name is required."); return; }
    if (!form.domain.trim()) { setFormError("Domain is required."); return; }

    const newCompany: Company = {
      id: Date.now().toString(),
      name: form.name.trim(),
      domain: form.domain.trim().replace(/^https?:\/\//, ""),
      description: form.description.trim(),
      foundedYear: parseInt(form.foundedYear) || new Date().getFullYear(),
      location: form.location.trim() || "Unknown",
      stage: form.stage,
      fundingTotal: form.fundingTotal.trim() || "Undisclosed",
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
    };

    addCompany(newCompany);
    setCompanies(getCompanies());
    setShowAddModal(false);
    setForm(EMPTY_FORM);
  };

  const allStages = useMemo(() => Array.from(new Set(companies.map((c) => c.stage))).sort(), [companies]);
  const allSectors = useMemo(() => Array.from(new Set(companies.flatMap((c) => c.tags))).sort(), [companies]);

  const filtered = useMemo(() => {
    return companies
      .filter((c) => {
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q)) ||
          c.location.toLowerCase().includes(q);
        const matchesStage = !stageFilter || c.stage === stageFilter;
        const matchesSector = !sectorFilter || c.tags.includes(sectorFilter);
        return matchesSearch && matchesStage && matchesSector;
      })
      .sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        if (typeof aVal === "string" && typeof bVal === "string") {
          return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortDir === "asc" ? aVal - bVal : bVal - aVal;
        }
        return 0;
      });
  }, [companies, search, stageFilter, sectorFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const activeFilterCount = [stageFilter, sectorFilter].filter(Boolean).length;

  const SortIcon = ({ field }: { field: keyof Company }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
    return sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-indigo-500" /> : <ArrowDown className="w-3 h-3 text-indigo-500" />;
  };

  const clearAllFilters = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("q");
      next.delete("stage");
      next.delete("sector");
      next.set("page", "1");
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Companies</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {filtered.length} {filtered.length === 1 ? "company" : "companies"} in your pipeline
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Company
        </button>
      </div>

      {/* Search + Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 p-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search companies, tags, location..."
              value={search}
              onChange={(e) => setParam("q", e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
            />
            {search && (
              <button
                onClick={() => setParam("q", "")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="h-7 w-px bg-slate-200" />
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border",
              showFilters || activeFilterCount > 0
                ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                : "text-slate-600 hover:bg-slate-50 border-transparent"
            )}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-0.5 w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="px-3 pb-3 flex items-center gap-3 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-medium text-slate-500">Filter by:</span>
            </div>
            <select
              value={stageFilter}
              onChange={(e) => setParam("stage", e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 cursor-pointer"
            >
              <option value="">All Stages</option>
              {allStages.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={sectorFilter}
              onChange={(e) => setParam("sector", e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 cursor-pointer"
            >
              <option value="">All Sectors</option>
              {allSectors.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {activeFilterCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X className="w-3 h-3" /> Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 border-b border-slate-200">
            <tr>
              <th
                className="px-5 py-3 font-medium text-slate-500 cursor-pointer hover:text-slate-700 select-none"
                onClick={() => handleSort("name")}
              >
                <div className="flex items-center gap-1.5">Company <SortIcon field="name" /></div>
              </th>
              <th
                className="px-5 py-3 font-medium text-slate-500 cursor-pointer hover:text-slate-700 select-none"
                onClick={() => handleSort("stage")}
              >
                <div className="flex items-center gap-1.5">Stage <SortIcon field="stage" /></div>
              </th>
              <th
                className="px-5 py-3 font-medium text-slate-500 cursor-pointer hover:text-slate-700 select-none"
                onClick={() => handleSort("fundingTotal")}
              >
                <div className="flex items-center gap-1.5">Funding <SortIcon field="fundingTotal" /></div>
              </th>
              <th
                className="px-5 py-3 font-medium text-slate-500 cursor-pointer hover:text-slate-700 select-none"
                onClick={() => handleSort("location")}
              >
                <div className="flex items-center gap-1.5">Location <SortIcon field="location" /></div>
              </th>
              <th className="px-5 py-3 font-medium text-slate-500">Sector</th>
              <th className="px-5 py-3 font-medium text-slate-500">
                <span className="sr-only">Enriched</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                      <Search className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-700 text-sm">No companies found</p>
                      <p className="text-xs text-slate-400 mt-1">Try adjusting your search or filters</p>
                    </div>
                    {(search || stageFilter || sectorFilter) && (
                      <button
                        onClick={clearAllFilters}
                        className="text-xs text-indigo-600 hover:underline"
                      >
                        Clear all filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginated.map((company) => (
                <tr key={company.id} className="hover:bg-slate-50/70 transition-colors group">
                  <td className="px-5 py-3.5">
                    <Link to={`/companies/${company.id}`} className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white border border-slate-200 rounded-lg flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                        {company.logoUrl ? (
                          <img
                            src={company.logoUrl}
                            alt={company.name}
                            className="w-full h-full object-contain p-1"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                          />
                        ) : (
                          <span className="text-base font-bold text-slate-400">{company.name[0]}</span>
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors text-sm">
                          {company.name}
                        </div>
                        <div className="text-xs text-slate-400">{company.domain}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
                        STAGE_COLORS[company.stage] ?? "bg-slate-50 text-slate-600 border-slate-200"
                      )}
                    >
                      {company.stage}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                    {company.fundingTotal}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{company.location}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {company.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs border border-slate-200 cursor-pointer hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-colors"
                          onClick={() => setParam("sector", tag)}
                        >
                          {tag}
                        </span>
                      ))}
                      {company.tags.length > 2 && (
                        <span className="px-2 py-0.5 bg-slate-50 text-slate-400 rounded text-xs border border-slate-100">
                          +{company.tags.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {company.enrichment && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">
                        <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                        Enriched
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <span className="text-xs text-slate-400">
              Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setParam("page", String(safePage - 1))}
                disabled={safePage <= 1}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setParam("page", String(p))}
                  className={cn(
                    "w-7 h-7 rounded-lg text-xs font-medium transition-colors",
                    p === safePage
                      ? "bg-indigo-600 text-white"
                      : "text-slate-500 hover:bg-slate-200"
                  )}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setParam("page", String(safePage + 1))}
                disabled={safePage >= totalPages}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Company Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddModal(false); }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Add Company</h2>
                <p className="text-xs text-slate-400 mt-0.5">Add a new company to your pipeline</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <div className="px-6 py-5 space-y-4">
              {formError && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  <X className="w-3.5 h-3.5 shrink-0" />
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Company Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    ref={firstInputRef}
                    type="text"
                    placeholder="e.g. Acme Corp"
                    value={form.name}
                    onChange={(e) => { setForm(f => ({ ...f, name: e.target.value })); setFormError(""); }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Domain <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. acme.com"
                    value={form.domain}
                    onChange={(e) => { setForm(f => ({ ...f, domain: e.target.value })); setFormError(""); }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Founded Year</label>
                  <input
                    type="number"
                    placeholder={String(new Date().getFullYear())}
                    value={form.foundedYear}
                    onChange={(e) => setForm(f => ({ ...f, foundedYear: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Stage</label>
                  <select
                    value={form.stage}
                    onChange={(e) => setForm(f => ({ ...f, stage: e.target.value as Company["stage"] }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 cursor-pointer transition-all"
                  >
                    {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Funding Total</label>
                  <input
                    type="text"
                    placeholder="e.g. $5M, Bootstrapped"
                    value={form.fundingTotal}
                    onChange={(e) => setForm(f => ({ ...f, fundingTotal: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. San Francisco, CA"
                    value={form.location}
                    onChange={(e) => setForm(f => ({ ...f, location: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Tags / Sectors</label>
                  <input
                    type="text"
                    placeholder="e.g. AI, SaaS, B2B (comma-separated)"
                    value={form.tags}
                    onChange={(e) => setForm(f => ({ ...f, tags: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Description</label>
                  <textarea
                    placeholder="Brief description of what the company does..."
                    value={form.description}
                    onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 resize-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCompany}
                className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm"
              >
                Add Company
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
