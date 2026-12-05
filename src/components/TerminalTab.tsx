import React, { useState } from 'react';
import {
  TERMINAL_COMMAND_META,
  type TerminalConfig,
  type TerminalCustomCommand,
  type TerminalListKey,
} from '../types/metadata';

interface Props {
  terminal: TerminalConfig;
  disabled: boolean;
  onChange: (next: TerminalConfig) => void;
}

export const TerminalTab: React.FC<Props> = ({ terminal, disabled, onChange }) => {
  const [selectedList, setSelectedList] = useState<TerminalListKey>('pickup');

  const activeItems = terminal.lists[selectedList] ?? [];

  const handleListTextChange = (text: string) => {
    const items =
      selectedList === 'poem'
        ? text.split(/\n---\n/).map((s) => s.trim()).filter(Boolean)
        : text.split('\n').map((s) => s.trim()).filter(Boolean);

    onChange({
      ...terminal,
      lists: {
        ...terminal.lists,
        [selectedList]: items,
      },
    });
  };

  const addCustomCommand = () => {
    onChange({
      ...terminal,
      customCommands: [
        ...terminal.customCommands,
        { command: 'secret', description: 'Show a secret love note', output: ['I love you endlessly 💕'] },
      ],
    });
  };

  const updateCustomCommand = (idx: number, patch: Partial<TerminalCustomCommand>) => {
    const next = [...terminal.customCommands];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...terminal, customCommands: next });
  };

  const removeCustomCommand = (idx: number) => {
    onChange({
      ...terminal,
      customCommands: terminal.customCommands.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Welcome Banner */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Terminal Header, Welcome &amp; Stats Output</h2>
          <p className="text-xs text-slate-400">
            Configure the Terminal of Love title, startup banner, and <code>stats</code> command values (blank values auto-sync from Love Wrapped stats).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Terminal Header Title</label>
            <input
              type="text"
              value={terminal.title}
              onChange={(e) => onChange({ ...terminal, title: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Welcome Lines (one per line)</label>
            <textarea
              rows={3}
              value={terminal.welcomeLines.join('\n')}
              onChange={(e) => onChange({ ...terminal, welcomeLines: e.target.value.split('\n') })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-mono text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
          {(
            [
              ['daysTogether', 'Days together'],
              ['messagesSent', 'Messages sent'],
              ['callsMade', 'Calls made'],
              ['emojisShared', 'Emojis shared'],
              ['loveYouCount', '"I love you" count'],
              ['happinessLevel', 'Happiness level'],
            ] as const
          ).map(([field, label]) => (
            <div key={field} className="space-y-1">
              <label className="block text-xs text-slate-400">{label}</label>
              <input
                type="text"
                value={terminal.statsLines[field]}
                onChange={(e) =>
                  onChange({
                    ...terminal,
                    statsLines: { ...terminal.statsLines, [field]: e.target.value },
                  })
                }
                disabled={disabled}
                placeholder="Auto from stats"
                className="w-full rounded border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-600"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Built-in Command Responses */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Built-in Command Responses</h2>
          <p className="text-xs text-slate-400">
            Select a command to override its response pool. Leave empty to keep the site&apos;s built-in default pool.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TERMINAL_COMMAND_META.map((meta) => {
            const count = terminal.lists[meta.key]?.length ?? 0;
            const active = selectedList === meta.key;
            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => setSelectedList(meta.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono transition ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {meta.label}
                {count > 0 && <span className="ml-1.5 text-[10px] opacity-80">({count})</span>}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Editing <code className="text-sky-300">{selectedList}</code>{' '}
              ({TERMINAL_COMMAND_META.find((m) => m.key === selectedList)?.description})
            </span>
            <span>
              {selectedList === 'poem' ? 'Separate multi-line poems with --- on its own line' : 'One response per line'}
            </span>
          </div>
          <textarea
            rows={7}
            value={selectedList === 'poem' ? activeItems.join('\n---\n') : activeItems.join('\n')}
            onChange={(e) => handleListTextChange(e.target.value)}
            disabled={disabled}
            placeholder={
              selectedList === 'poem'
                ? 'Roses are red...\n---\nSecond poem here...'
                : `Enter custom ${selectedList} responses (one per line). Leave blank to use built-in defaults.`
            }
            className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-mono text-emerald-300 placeholder-slate-600 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </section>

      {/* Custom Commands */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Custom Terminal Commands ({terminal.customCommands.length})</h2>
            <p className="text-xs text-slate-400">
              Add brand new commands (e.g. <code>anniversary</code>, <code>playlist</code>, <code>note</code>) that appear in <code>help</code> and Quick Commands.
            </p>
          </div>
          <button
            type="button"
            onClick={addCustomCommand}
            disabled={disabled}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white transition"
          >
            + Add Command
          </button>
        </div>

        {terminal.customCommands.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No custom commands added yet.</p>
        ) : (
          <div className="space-y-3">
            {terminal.customCommands.map((cmd, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 space-y-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={cmd.command}
                    onChange={(e) =>
                      updateCustomCommand(idx, { command: e.target.value.replace(/\s+/g, '').toLowerCase() })
                    }
                    disabled={disabled}
                    placeholder="command (no spaces)"
                    className="sm:col-span-4 rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-emerald-300"
                  />
                  <input
                    type="text"
                    value={cmd.description}
                    onChange={(e) => updateCustomCommand(idx, { description: e.target.value })}
                    disabled={disabled}
                    placeholder="Description shown in help"
                    className="sm:col-span-7 rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeCustomCommand(idx)}
                    disabled={disabled}
                    className="sm:col-span-1 text-xs text-rose-400 hover:text-rose-300 py-1"
                  >
                    Delete
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={cmd.output.join('\n')}
                  onChange={(e) => updateCustomCommand(idx, { output: e.target.value.split('\n') })}
                  disabled={disabled}
                  placeholder="Output lines printed when command runs..."
                  className="w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-slate-200"
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
