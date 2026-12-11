
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Bell, Check, Globe2, Moon, Save, ShieldCheck, Sun, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPut } from "@/lib/api";
import type { User, UserSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Settings() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userQuery = useQuery({ queryKey: ["me"], queryFn: () => apiGet<User>("/auth/me"), retry: false });
  const settingsQuery = useQuery({ queryKey: ["settings"], queryFn: () => apiGet<UserSettings>("/users/settings"), enabled: !!userQuery.data, retry: false });

  const [name, setName] = useState("");
  const [theme, setTheme] = useState<UserSettings["theme"]>("light");
  const [language, setLanguage] = useState("English");
  const [voice, setVoice] = useState(true);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => { if (userQuery.isError) navigate("/login"); }, [navigate, userQuery.isError]);
  useEffect(() => { if (userQuery.data) setName(userQuery.data.name); }, [userQuery.data]);
  useEffect(() => { if (settingsQuery.data) { setTheme(settingsQuery.data.theme); setLanguage(settingsQuery.data.language); setVoice(settingsQuery.data.voice_enabled); setNotifications(settingsQuery.data.notifications_enabled); } }, [settingsQuery.data]);

  const profileMutation = useMutation({
    mutationFn: () => apiPut<User>("/users/profile", { name }),
    onSuccess: (data) => { queryClient.setQueryData(["me"], data); toast.success("Profile updated"); }
  });

  const settingsMutation = useMutation({
    mutationFn: () => apiPut<UserSettings>("/users/settings", { theme, language, voice_enabled: voice, notifications_enabled: notifications }),
    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);
      document.documentElement.classList.toggle("dark", theme === "dark");
      localStorage.setItem("wellbot-theme", theme === "dark" ? "dark" : "light");
      toast.success("Preferences saved");
    }
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    profileMutation.mutate();
    settingsMutation.mutate();
  };

  const popupStyle = "!rounded-xl !border-slate-200 !bg-white !text-[#0f2c59] dark:!border-white/10 dark:!bg-[#14243a] dark:!text-white";
  const optionStyle = "rounded-lg data-[highlighted]:bg-[#0f766e]/10 data-[highlighted]:text-[#0f2c59] dark:data-[highlighted]:bg-[#25445b] dark:data-[highlighted]:text-white";

  return (
    <main className="min-h-svh bg-[#f8f9fa] px-4 py-6 text-[#0f2c59] dark:bg-[#0b192c] dark:text-white sm:px-8" data-testid="settings-page">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between">
          <div>
            <Link to="/chat" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#0f766e]" data-testid="settings-back-link">
              <ArrowLeft size={16} /> Back to chat
            </Link>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight" data-testid="settings-heading">Your settings</h1>
            <p className="mt-2 text-sm text-slate-500" data-testid="settings-description">Shape a calmer, more personal WellBot experience.</p>
          </div>
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[#0f766e] text-white">
            <ShieldCheck size={22} />
          </span>
        </header>

        <form onSubmit={submit} className="mt-10 space-y-5" data-testid="settings-form">
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5" data-testid="settings-profile-card">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#22b8cf]/10 text-[#0f766e]">
                <UserRound size={18} />
              </span>
              <div>
                <h2 className="font-heading font-bold" data-testid="settings-profile-title">Profile</h2>
                <p className="text-xs text-slate-500">Visible only to you</p>
              </div>
            </div>
            <label className="block text-sm font-semibold">
              Name
              <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 h-11 rounded-xl" data-testid="settings-name-input" />
            </label>
            <p className="mt-4 text-xs text-slate-500" data-testid="settings-email-value">{userQuery.data?.email}</p>
          </section>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5" data-testid="settings-preferences-card">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#22b8cf]/10 text-[#0f766e]">
                <Moon size={18} />
              </span>
              <div>
                <h2 className="font-heading font-bold" data-testid="settings-preferences-title">Preferences</h2>
                <p className="text-xs text-slate-500">Personalize your workspace</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Theme</label>
                <Select value={theme} onValueChange={(value) => setTheme(value as UserSettings["theme"])}>
                  <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white text-sm dark:border-white/10 dark:bg-[#14243a] dark:text-white">
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent className={popupStyle}>
                    <SelectItem value="light" className={optionStyle}>Light</SelectItem>
                    <SelectItem value="dark" className={optionStyle}>Dark</SelectItem>
                    <SelectItem value="system" className={optionStyle}>System</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Language</label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white text-sm dark:border-white/10 dark:bg-[#14243a] dark:text-white">
                    <Globe2 size={16} className="mr-2 text-slate-400" />
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent className={popupStyle}>
                    {["English", "Tamil", "Hindi", "Telugu", "Malayalam", "Kannada"].map((item) => (
                      <SelectItem key={item} value={item} className={optionStyle}>{item}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button type="button" onClick={() => setVoice((value) => !value)} className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3 text-left text-sm dark:border-white/10" data-testid="settings-voice-toggle">
                <span className="flex items-center gap-3"><VolumeIcon /> Voice playback</span>
                <span className={`flex size-5 items-center justify-center rounded-full ${voice ? "bg-[#0f766e] text-white" : "bg-slate-100 text-transparent dark:bg-white/10"}`}>
                  <Check size={13} />
                </span>
              </button>

              <button type="button" onClick={() => setNotifications((value) => !value)} className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3 text-left text-sm dark:border-white/10" data-testid="settings-notifications-toggle">
                <span className="flex items-center gap-3"><Bell size={17} className="text-slate-400" /> Helpful notifications</span>
                <span className={`flex size-5 items-center justify-center rounded-full ${notifications ? "bg-[#0f766e] text-white" : "bg-slate-100 text-transparent dark:bg-white/10"}`}>
                  <Check size={13} />
                </span>
              </button>
            </div>
          </section>

          <div className="flex justify-end">
            <Button type="submit" disabled={profileMutation.isPending || settingsMutation.isPending} className="rounded-xl bg-[#0f766e] px-6 text-white hover:bg-[#0f2c59]" data-testid="settings-save-button">
              <Save size={16} /> Save changes
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}

function VolumeIcon() {
  return <Sun size={17} className="text-slate-400" />;
}
