"use client";

import { useState } from "react";
import { Download, RotateCcw, Save } from "lucide-react";
import { exportCsv, exportJson } from "@/lib/productivity";
import { useFocusStore } from "@/lib/store";
import { durations, FocusMode, ThemeMode, treeTypes, TreeType, WorkMode, workModes } from "@/lib/types";

export default function SettingsPage() {
  const settings = useFocusStore((state) => state.settings);
  const tasks = useFocusStore((state) => state.tasks);
  const sessions = useFocusStore((state) => state.sessions);
  const updateSettings = useFocusStore((state) => state.updateSettings);
  const resetAll = useFocusStore((state) => state.resetAll);
  const [saved, setSaved] = useState(false);

  function markSaved() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1400);
  }

  function reset() {
    if (window.confirm("Reset all Focus Grove local data and settings?")) resetAll();
  }

  function download(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Local preferences</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-normal">Settings</h1>
      <section className="glass-card mt-8 p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-semibold">Default Pomodoro duration<select className="calm-field mt-2" value={settings.defaultDuration} onChange={(e) => { updateSettings({ defaultDuration: Number(e.target.value) }); markSaved(); }}>{durations.map((item) => <option key={item} value={item}>{item} minutes</option>)}</select></label>
          <label className="block text-sm font-semibold">Default tree type<select className="calm-field mt-2" value={settings.defaultTreeType} onChange={(e) => { updateSettings({ defaultTreeType: e.target.value as TreeType }); markSaved(); }}>{treeTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="block text-sm font-semibold">Default Work Mode<select className="calm-field mt-2" value={settings.activeWorkMode} onChange={(e) => { updateSettings({ activeWorkMode: e.target.value as WorkMode }); markSaved(); }}>{workModes.map((mode) => <option key={mode}>{mode}</option>)}</select></label>
          <label className="block text-sm font-semibold">Default focus mode<select className="calm-field mt-2" value={settings.defaultFocusMode} onChange={(e) => { updateSettings({ defaultFocusMode: e.target.value as FocusMode }); markSaved(); }}><option>Normal Mode</option><option>Strict Mode</option></select></label>
          <label className="block text-sm font-semibold">Theme<select className="calm-field mt-2" value={settings.theme} onChange={(e) => { updateSettings({ theme: e.target.value as ThemeMode }); markSaved(); }}><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></label>
          <label className="block text-sm font-semibold md:col-span-2">Sound volume<div className="mt-3 flex items-center gap-4"><input className="w-full accent-moss" type="range" min={0} max={100} value={settings.soundVolume} onChange={(e) => { updateSettings({ soundVolume: Number(e.target.value) }); markSaved(); }} /><span className="w-14 text-right">{settings.soundVolume}%</span></div></label>
          <label className="flex items-center justify-between gap-4 rounded-3xl bg-white/70 p-4 text-sm font-semibold dark:bg-white/10 md:col-span-2">
            Enable strict mode warning
            <input className="h-5 w-5 accent-moss" type="checkbox" checked={settings.strictWarning} onChange={(e) => { updateSettings({ strictWarning: e.target.checked }); markSaved(); }} />
          </label>
        </div>
        <div className="mt-8 rounded-3xl bg-white/70 p-5 dark:bg-white/10">
          <h2 className="text-xl font-semibold">Export productivity data</h2>
          <p className="mt-2 text-sm text-ink/62 dark:text-mist/62">Exports include tasks, sessions, trees, focus minutes, work mode, notes, and blockers.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="secondary-button" onClick={() => download("focus-grove-export.json", exportJson(tasks, sessions), "application/json")}><Download size={18} />JSON</button>
            <button className="secondary-button" onClick={() => download("focus-grove-export.csv", exportCsv(tasks, sessions), "text/csv")}><Download size={18} />CSV</button>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5 dark:border-white/10">
          <p className="text-sm font-medium text-moss">{saved ? "Settings saved locally." : "Stored on this device."}</p>
          <div className="flex gap-3">
            <button className="secondary-button" onClick={markSaved}><Save size={18} />Save</button>
            <button className="primary-button bg-[#9b4d3d] hover:bg-[#803f32]" onClick={reset}><RotateCcw size={18} />Reset all local data</button>
          </div>
        </div>
      </section>
    </div>
  );
}
