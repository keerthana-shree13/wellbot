
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  LogOut,
  MessageCircle,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { ConversationSummary } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  onNewConversation: () => void;
  isCreating: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  conversations: ConversationSummary[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (item: ConversationSummary) => void;
  onDeleteConversation: (id: string) => void;
  onLogout: () => void;
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onCloseMobile,
  onToggleCollapse,
  onNewConversation,
  isCreating,
  search,
  onSearchChange,
  conversations,
  activeId,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onLogout,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <button
          className="fixed inset-0 z-30 bg-[#0f2c59]/40 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200/80 bg-white/95 p-4 backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#0b192c] ${
          collapsed ? "w-[76px]" : "w-[280px]"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between">
          <Link
            to="/chat"
            onClick={onCloseMobile}
            className="flex min-w-0 items-center gap-3"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0f766e] text-white">
              <Activity size={20} />
            </span>

            {!collapsed && (
              <span className="min-w-0">
                <strong className="block font-heading text-sm text-[#0f2c59] dark:text-white">
                  WellBot
                </strong>
                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                  Medical guidance. Human care.
                </span>
              </span>
            )}
          </Link>

          <button
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-[#0f766e] dark:hover:bg-white/10 lg:block"
            aria-label="Toggle sidebar width"
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>

          <button
            onClick={onCloseMobile}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <Button
          onClick={onNewConversation}
          disabled={isCreating}
          className={`mt-8 h-11 rounded-xl bg-[#0f766e] text-white hover:bg-[#0f2c59] ${
            collapsed ? "px-0" : "justify-start px-4"
          }`}
        >
          <Plus size={18} />
          {!collapsed && <span className="ml-2">New conversation</span>}
        </Button>

        {!collapsed && (
          <>
            <div className="relative mt-5">
              <Search
                className="absolute left-3 top-3 text-slate-400"
                size={16}
              />
              <input
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search history"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-[#22b8cf] dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div className="mt-7 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <span>Recent conversations</span>
              <MessageCircle size={14} />
            </div>

            <div className="mt-3 flex-1 space-y-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500 dark:bg-white/5">
                  Your saved conversations will appear here.
                </p>
              ) : (
                conversations.map((item) => (
                  <div
                    key={item.id}
                    className={`group flex items-center gap-2 rounded-xl p-3 text-sm ${
                      activeId === item.id
                        ? "bg-[#22b8cf]/10 text-[#0f766e]"
                        : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5"
                    }`}
                  >
                    <button
                      onClick={() => onSelectConversation(item.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="block truncate font-semibold">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-[10px] text-slate-400">
                        {item.message_count} messages
                      </span>
                    </button>

                    <button
                      onClick={() => onRenameConversation(item)}
                      className="hidden rounded p-1 text-slate-400 hover:text-[#0f766e] group-hover:block"
                      aria-label={`Rename ${item.title}`}
                    >
                      <Clipboard size={13} />
                    </button>

                    <button
                      onClick={() => onDeleteConversation(item.id)}
                      className="hidden rounded p-1 text-slate-400 hover:text-rose-500 group-hover:block"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        <div className="mt-auto border-t border-slate-100 pt-4 dark:border-white/10">
          {!collapsed && (
            <div className="mb-3 rounded-xl bg-[#22b8cf]/10 p-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0f766e]">
                <ShieldAlert size={15} />
                Safety guardrails active
              </div>
              <p className="mt-1 text-[10px] leading-4 text-slate-500">
                General guidance, never diagnosis.
              </p>
            </div>
          )}

          <Link
            to="/settings"
            onClick={onCloseMobile}
            className={`flex items-center gap-3 rounded-xl p-2 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-[#0f766e] dark:hover:bg-white/5 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <Settings size={18} />
            {!collapsed && "Settings"}
          </Link>

          <button
            onClick={onLogout}
            className={`mt-1 flex w-full items-center gap-3 rounded-xl p-2 text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut size={18} />
            {!collapsed && "Log out"}
          </button>
        </div>
      </aside>
    </>
  );
}
