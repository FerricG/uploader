import React from 'react';
import type { DesktopConfig, LockScreenConfig } from '../types/metadata';

interface Props {
  lockScreen: LockScreenConfig;
  desktop: DesktopConfig;
  disabled: boolean;
  onLockScreenChange: (next: LockScreenConfig) => void;
  onDesktopChange: (next: DesktopConfig) => void;
}

export const LockAndBrandingTab: React.FC<Props> = ({
  lockScreen,
  desktop,
  disabled,
  onLockScreenChange,
  onDesktopChange,
}) => {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Lock Screen &amp; Open Word</h2>
          <p className="text-xs text-slate-400">
            Configure the voice/text unlock phrase and all text shown on the initial Love OS lock screen.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 space-y-1">
            <label className="block text-xs font-medium text-sky-300">
              Open / Unlock Word(s) <span className="text-slate-400 font-normal">(comma-separated aliases supported, e.g. <code>open, i love you</code>)</span>
            </label>
            <input
              type="text"
              value={lockScreen.unlockWord}
              onChange={(e) => onLockScreenChange({ ...lockScreen, unlockWord: e.target.value })}
              disabled={disabled}
              placeholder="open, i love you"
              className="w-full rounded-md border border-sky-500/40 bg-slate-950/80 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Lock Screen Title</label>
            <input
              type="text"
              value={lockScreen.title}
              onChange={(e) => onLockScreenChange({ ...lockScreen, title: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Lock Screen Subtitle</label>
            <input
              type="text"
              value={lockScreen.subtitle}
              onChange={(e) => onLockScreenChange({ ...lockScreen, subtitle: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Prompt Instruction</label>
            <input
              type="text"
              value={lockScreen.promptText}
              onChange={(e) => onLockScreenChange({ ...lockScreen, promptText: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Footer Text</label>
            <input
              type="text"
              value={lockScreen.footerText}
              onChange={(e) => onLockScreenChange({ ...lockScreen, footerText: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Desktop &amp; Taskbar Names</h2>
          <p className="text-xs text-slate-400">
            Customize the OS taskbar branding and desktop app icon labels.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Taskbar Brand Name</label>
            <input
              type="text"
              value={desktop.brandName}
              onChange={(e) => onDesktopChange({ ...desktop, brandName: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Love Wrapped App Label</label>
            <input
              type="text"
              value={desktop.wrappedAppName}
              onChange={(e) => onDesktopChange({ ...desktop, wrappedAppName: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Love Quiz App Label</label>
            <input
              type="text"
              value={desktop.quizAppName}
              onChange={(e) => onDesktopChange({ ...desktop, quizAppName: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Terminal App Label</label>
            <input
              type="text"
              value={desktop.terminalAppName}
              onChange={(e) => onDesktopChange({ ...desktop, terminalAppName: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
