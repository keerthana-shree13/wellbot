import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe2, Menu, Moon, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import type { User } from "@/lib/types";

const languages = [
  "English",
  "Tamil",
  "Hindi",
  "Telugu",
  "Malayalam",
  "Kannada",
];

interface NavbarProps {
  title: string;
  status: string;
  user: User | undefined;
  language: string;
  onLanguageChange: (value: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onMenuClick: () => void;
}

export default function Navbar({
  title,
  status,
  user,
  language,
  onLanguageChange,
  isDark,
  onToggleTheme,
  onMenuClick,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/70 bg-[#f8f9fa]/90 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b192c]/90 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#0f2c59] dark:text-white">
            {title}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
            <span className="size-1.5 rounded-full bg-[#22b8cf]" />
            {status}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        
      <label className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5"><Globe2 size={15}/><Select value={language} onValueChange={onLanguageChange}><SelectTrigger className="h-7 w-[105px] border-0 bg-transparent p-0 text-xs font-semibold text-slate-600 shadow-none focus:ring-0 dark:text-[#f1e7d0]"><SelectValue/></SelectTrigger><SelectContent style={{ backgroundColor: isDark ? "#14243a" : "#ffffff", color: isDark ? "#f1e7d0" : "#0f2c59", border: isDark ? "1px solid rgba(255,255,255,0.12)" : "1px solid #e2e8f0" }} className="!z-[100] !min-w-[140px] !rounded-xl !shadow-xl">{languages.map((item)=><SelectItem key={item} value={item} className="cursor-pointer rounded-lg py-2 text-sm text-[#f1e7d0] data-[highlighted]:bg-[#25445b] data-[highlighted]:text-white">{item}</SelectItem>)}</SelectContent></Select></label>


        <button
          onClick={onToggleTheme}
          className="rounded-xl p-2.5 text-slate-500 hover:bg-white hover:text-[#0f766e] dark:hover:bg-white/10"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <Link
          to="/settings"
          aria-label="Open profile and settings"
          className="flex size-9 items-center justify-center rounded-full bg-[#0f2c59] text-xs font-bold text-white ring-2 ring-[#22b8cf]/20"
        >
          {user?.name?.slice(0, 1).toUpperCase() ?? "W"}
        </Link>
      </div>
    </header>
  );
}
