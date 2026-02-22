import { useState, useEffect, useRef, ElementType } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft, Globe, MapPin, Calendar, DollarSign, Tag,
  ExternalLink, Loader2, Sparkles, Check, Clock, FileText,
  TrendingUp, Users, Newspaper, Handshake, ChevronDown, Plus,
  BookmarkPlus, AlertCircle, Save
} from "lucide-react";
import { Company, EnrichmentData, List, Signal } from "../types";
import { getCompany, saveCompany } from "../lib/store";
import { cn } from "../lib/utils";
import { format, parseISO } from "date-fns";

const STAGE_COLORS: Record<string, string> = {
  "Seed": "bg-sky-50 text-sky-700 border-sky-100",
  "Series A": "bg-blue-50 text-blue-700 border-blue-100",
  "Series B": "bg-indigo-50 text-indigo-700 border-indigo-100",
  "Series C+": "bg-violet-50 text-violet-700 border-violet-100",
  "Public": "bg-emerald-50 text-emerald-700 border-emerald-100",
};

const SIGNAL_META: Record<
  Signal["type"],
  { icon: ElementType; color: string; dotColor: string; label: string }
> = {
  funding: { icon: DollarSign, color: "text-emerald-600 bg-emerald-50 border-emerald-100", dotColor: "bg-emerald-500", label: "Funding" },
  hiring: { icon: Users, color: "text-blue-600 bg-blue-50 border-blue-100", dotColor: "bg-blue-500", label: "Hiring" },
  product: { icon: TrendingUp, color: "text-indigo-600 bg-indigo-50 border-indigo-100", dotColor: "bg-indigo-500", label: "Product" },
  news: { icon: Newspaper, color: "text-amber-600 bg-amber-50 border-amber-100", dotColor: "bg-amber-500", label: "News" },
  partnership: { icon: Handshake, color: "text-violet-600 bg-violet-50 border-violet-100", dotColor: "bg-violet-500", label: "Partnership" },
};

// Skeleton loader component
function ProfileSkeleton() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
      <div className="w-24 h-4 bg-slate-200 rounded" />
      <div className="flex items-start gap-6">
        <div className="w-20 h-20 bg-slate-200 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="w-48 h-7 bg-slate-200 rounded" />
          <div className="w-72 h-4 bg-slate-100 rounded" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2 space-y-4">
          <div className="h-40 bg-slate-100 rounded-xl" />
          <div className="h-32 bg-slate-100 rounded-xl" />
        </div>
        <div className="space-y-4">
          <div className="h-28 bg-slate-100 rounded-xl" />
          <div className="h-36 bg-slate-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function CompanyProfile() {
  const { id } = useParams();
  const [company, setCompany] = useState<Company | undefined | null>(undefined);
  const [enriching, setEnriching] = useState(false);
  const [enrichError, setEnrichError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [notesSaved, setNotesSaved] = useState(false);
  const [lists, setLists] = useState<List[]>([]);
  const [showListDropdown, setShowListDropdown] = useState(false);
  const [saveConfirm, setSaveConfirm] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id) {
      const c = getCompany(id);
      setCompany(c ?? null);
      if (c?.notes) setNotes(c.notes);
    }
  }, [id]);

  useEffect(() => {
    const saved = localStorage.getItem("vc_scout_lists");
    setLists(saved ? JSON.parse(saved) : []);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowListDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (company === undefined) return <ProfileSkeleton />;
  if (company === null) {
    return (
      <div className="max-w-5xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Companies
        </Link>
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center shadow-sm">
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-medium text-slate-700">Company not found</p>
          <p className="text-sm text-slate-400 mt-1">This company may have been removed.</p>
          <Link to="/" className="mt-4 inline-block text-sm text-indigo-600 hover:underline">Go back to companies</Link>
        </div>
      </div>
    );
  }

  const handleEnrich = async () => {
    setEnriching(true);
    setEnrichError(null);
    try {
      const response = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: `https://${company.domain}` }),
      });
      if (!response.ok) {
        // Read the actual error message from the server JSON body
        let serverMsg = `Server error ${response.status}`;
        try {
          const errJson = await response.json();
          if (errJson?.error) serverMsg = errJson.error;
        } catch { /* ignore parse errors */ }
        throw new Error(serverMsg);
      }
      const data: EnrichmentData = await response.json();
      const updated = { ...company, enrichment: data };
      setCompany(updated);
      saveCompany(updated);
    } catch (err: any) {
      setEnrichError(err.message ?? "Failed to enrich. Please try again.");
    } finally {
      setEnriching(false);
    }
  };

  const handleSaveNote = () => {
    const updated = { ...company, notes };
    setCompany(updated);
    saveCompany(updated);
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  const handleSaveToList = (list: List) => {
    if (list.companyIds.includes(company.id)) return;
    const updatedList = { ...list, companyIds: [...list.companyIds, company.id] };
    const updatedLists = lists.map((l) => (l.id === list.id ? updatedList : l));
    setLists(updatedLists);
    localStorage.setItem("vc_scout_lists", JSON.stringify(updatedLists));
    setSaveConfirm(list.name);
    setShowListDropdown(false);
    setTimeout(() => setSaveConfirm(null), 2500);
  };

  const isInList = (list: List) => list.companyIds.includes(company.id);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Companies
      </Link>

      {/* Save confirm toast */}
      {saveConfirm && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-slate-900 text-white rounded-xl shadow-xl text-sm animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400" />
          Saved to <span className="font-medium">{saveConfirm}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-white border border-slate-200 rounded-xl flex items-center justify-center p-1.5 shadow-sm shrink-0">
              {company.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={company.name}
                  className="w-full h-full object-contain"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              ) : (
                <span className="text-2xl font-bold text-slate-400">{company.name[0]}</span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{company.name}</h1>
                <span className={cn(
                  "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                  STAGE_COLORS[company.stage] ?? "bg-slate-50 text-slate-600 border-slate-200"
                )}>
                  {company.stage}
                </span>
                {company.enrichment && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <span className="w-1 h-1 rounded-full bg-emerald-500" />
                    Enriched
                  </span>
                )}
              </div>
              <div className="flex items-center flex-wrap gap-4 mt-2 text-xs text-slate-500">
                <a
                  href={`https://${company.domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-indigo-600 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {company.domain}
                  <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                </a>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {company.location}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Founded {company.foundedYear}
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5" /> {company.fundingTotal} raised
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Save to List */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowListDropdown((v) => !v)}
                className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-medium transition-colors"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save to List
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {showListDropdown && (
                <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl border border-slate-200 shadow-lg z-20 overflow-hidden">
                  {lists.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-400 text-center">
                      No lists yet.{" "}
                      <Link to="/lists" className="text-indigo-600 hover:underline">Create one</Link>
                    </div>
                  ) : (
                    lists.map((list) => (
                      <button
                        key={list.id}
                        onClick={() => handleSaveToList(list)}
                        disabled={isInList(list)}
                        className={cn(
                          "w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors",
                          isInList(list)
                            ? "text-slate-400 cursor-default bg-slate-50"
                            : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                        )}
                      >
                        <span>{list.name}</span>
                        {isInList(list) ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 opacity-40" />
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Enrich button */}
            <button
              onClick={handleEnrich}
              disabled={enriching}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all shadow-sm",
                enriching
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-md"
              )}
            >
              {enriching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {enriching ? "Enriching..." : company.enrichment ? "Re-enrich" : "Enrich"}
            </button>
          </div>
        </div>
      </div>

      {/* Enrich error */}
      {enrichError && (
        <div className="flex items-start gap-3 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Enrichment failed</p>
            <p className="text-red-500 text-xs mt-0.5">{enrichError}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        {/* Left/Main column */}
        <div className="col-span-2 space-y-6">
          {/* Overview */}
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">Overview</h2>
            <p className="text-slate-600 text-sm leading-relaxed">{company.description}</p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 text-center">
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Total Funding</div>
                <div className="text-lg font-bold text-slate-900 font-mono">{company.fundingTotal}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 text-center">
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Stage</div>
                <div className="text-lg font-bold text-slate-900">{company.stage}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 text-center">
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Founded</div>
                <div className="text-lg font-bold text-slate-900">{company.foundedYear}</div>
              </div>
            </div>
          </section>

          {/* Signals Timeline */}
          {company.signals && company.signals.length > 0 && (
            <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-5">Signals Timeline</h2>
              <div className="relative space-y-0">
                {company.signals.map((signal, idx) => {
                  const meta = SIGNAL_META[signal.type];
                  const Icon = meta.icon;
                  const isLast = idx === company.signals!.length - 1;
                  return (
                    <div key={signal.id} className="flex gap-4 relative">
                      {/* Timeline line */}
                      {!isLast && (
                        <div className="absolute left-4 top-8 bottom-0 w-px bg-slate-100" />
                      )}
                      {/* Dot */}
                      <div className={cn("w-8 h-8 rounded-full border flex items-center justify-center shrink-0 z-10", meta.color)}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      {/* Content */}
                      <div className={cn("flex-1 pb-5", isLast ? "" : "")}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-medium text-slate-900 text-sm">{signal.title}</span>
                            <span className={cn("ml-2 text-[10px] font-medium px-1.5 py-0.5 rounded border", meta.color)}>
                              {meta.label}
                            </span>
                          </div>
                          <span className="text-xs text-slate-400 shrink-0">
                            {format(parseISO(signal.date), "MMM d, yyyy")}
                          </span>
                        </div>
                        {signal.description && (
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">{signal.description}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Enrichment Data */}
          {enriching && (
            <section className="bg-white rounded-xl border border-indigo-100 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                <h2 className="text-sm font-semibold text-slate-700">Scraping {company.domain}...</h2>
              </div>
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="h-4 bg-slate-100 rounded w-5/6" />
                <div className="flex gap-2 mt-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-6 w-20 bg-slate-100 rounded-full" />)}
                </div>
              </div>
            </section>
          )}

          {company.enrichment && !enriching && (
            <section className="bg-white rounded-xl border border-indigo-100 p-6 shadow-sm ring-2 ring-indigo-50">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-sm font-semibold text-slate-900">Live Enrichment</h2>
                <span className="ml-auto text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {format(new Date(company.enrichment.timestamp), "MMM d, h:mm a")}
                </span>
              </div>

              <div className="space-y-5">
                {/* Summary */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">AI Summary</h3>
                  <p className="text-sm text-slate-700 leading-relaxed bg-indigo-50/40 p-3.5 rounded-lg border border-indigo-100">
                    {company.enrichment.summary}
                  </p>
                </div>

                {/* What they do */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">What They Do</h3>
                  <ul className="space-y-1.5">
                    {company.enrichment.what_they_do.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 text-emerald-600" />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Derived Signals */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Derived Signals</h3>
                  <div className="flex flex-wrap gap-2">
                    {company.enrichment.derived_signals.map((signal, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100"
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        {signal}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Keywords */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Keywords</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {company.enrichment.keywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs border border-slate-200"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Source */}
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-400">
                    Source:{" "}
                    <a
                      href={company.enrichment.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline hover:text-indigo-500 inline-flex items-center gap-1"
                    >
                      {company.enrichment.source_url}
                      <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                    </a>
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {/* Tags */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tags</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {company.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium border border-slate-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-colors cursor-pointer"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>

          {/* Notes */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Notes</h2>
            </div>
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setNotesSaved(false);
              }}
              className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 resize-none transition-all"
              placeholder="Add your thesis, observations, or follow-up items..."
            />
            <button
              onClick={handleSaveNote}
              className={cn(
                "mt-2 w-full py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2",
                notesSaved
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                  : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-600"
              )}
            >
              {notesSaved ? (
                <><Check className="w-3.5 h-3.5" /> Saved</>
              ) : (
                <><Save className="w-3.5 h-3.5" /> Save Note</>
              )}
            </button>
          </section>

          {/* Lists this company is in */}
          {lists.some((l) => l.companyIds.includes(company.id)) && (
            <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <BookmarkPlus className="w-3.5 h-3.5 text-slate-400" />
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">In Lists</h2>
              </div>
              <div className="space-y-1.5">
                {lists
                  .filter((l) => l.companyIds.includes(company.id))
                  .map((l) => (
                    <Link
                      key={l.id}
                      to="/lists"
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-200 transition-colors group"
                    >
                      <span className="text-xs font-medium text-slate-700 group-hover:text-indigo-700">{l.name}</span>
                      <span className="text-[10px] text-slate-400">{l.companyIds.length} cos</span>
                    </Link>
                  ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
