import { Link, useLocation } from "react-router-dom";
import { LayoutGrid, Users, List as ListIcon, Search, Settings, Bell } from "lucide-react";
import { cn } from "../lib/utils";

const navItems = [
  {
    icon: Users,
    label: "Companies",
    path: "/",
    isActive: (pathname: string) => pathname === "/" || pathname.startsWith("/companies"),
  },
  {
    icon: ListIcon,
    label: "Lists",
    path: "/lists",
    isActive: (pathname: string) => pathname.startsWith("/lists"),
  },
  {
    icon: Search,
    label: "Saved Searches",
    path: "/saved",
    isActive: (pathname: string) => pathname.startsWith("/saved"),
  },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col shrink-0">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
              <LayoutGrid className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-slate-900">VC Scout</span>
              <div className="text-[10px] text-slate-400 leading-none mt-0.5">Intelligence Platform</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-3 pb-2">
            Navigation
          </div>
          {navItems.map((item) => {
            const active = item.isActive(location.pathname);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                )}
              >
                <item.icon
                  className={cn("w-4 h-4 shrink-0", active ? "text-indigo-600" : "text-slate-400")}
                />
                {item.label}
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 border-t border-slate-100 space-y-0.5">
          <div className="flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer text-sm font-medium transition-colors">
            <Settings className="w-4 h-4 shrink-0" />
            Settings
          </div>
          {/* User */}
          <div className="flex items-center gap-3 px-3 py-2 mt-1">
            <div className="w-7 h-7 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold text-xs shadow-sm">
              JD
            </div>
            <div>
              <div className="text-xs font-medium text-slate-700">John Doe</div>
              <div className="text-[10px] text-slate-400">Partner</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex-1 max-w-sm relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Jump to company, list, or search..."
              className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all placeholder:text-slate-400"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] font-medium text-slate-400 bg-slate-100 border border-slate-200 rounded">
              ⌘K
            </kbd>
          </div>

          <div className="flex items-center gap-3 ml-4">
            <button className="relative p-1.5 text-slate-400 hover:text-slate-600 transition-colors rounded-lg hover:bg-slate-50">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full" />
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
