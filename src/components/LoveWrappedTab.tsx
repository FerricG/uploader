import React from 'react';
import type { LoveWrappedConfig, StatMetadata, StatTileType } from '../types/metadata';

interface Props {
  loveWrapped: LoveWrappedConfig;
  stats: StatMetadata[];
  disabled: boolean;
  onLoveWrappedChange: (next: LoveWrappedConfig) => void;
  onStatsChange: (next: StatMetadata[]) => void;
}

const STAT_TYPES: StatTileType[] = ['counter', 'date', 'location', 'text', 'progress'];

export const LoveWrappedTab: React.FC<Props> = ({
  loveWrapped,
  stats,
  disabled,
  onLoveWrappedChange,
  onStatsChange,
}) => {
  const updateStat = (idx: number, patch: Partial<StatMetadata>) => {
    const next = [...stats];
    next[idx] = { ...next[idx], ...patch };
    onStatsChange(next);
  };

  const addStatTile = () => {
    onStatsChange([
      ...stats,
      { title: 'New Stat', subtitle: 'sweet detail', icon: '✨', type: 'text', value: '' },
    ]);
  };

  const removeStatTile = (idx: number) => {
    onStatsChange(stats.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-6">
      {/* Hero & Partner Initials */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Hero, Partners &amp; Footer</h2>
          <p className="text-xs text-slate-400">
            Edit the Love Wrapped header, partner initials (<code>A ♥ B</code>), and footer copy.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Page Title</label>
            <input
              type="text"
              value={loveWrapped.pageTitle}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, pageTitle: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Hero Heading</label>
            <input
              type="text"
              value={loveWrapped.heroTitle}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, heroTitle: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Hero Subtitle (after days)</label>
            <input
              type="text"
              value={loveWrapped.heroSubtitleSuffix}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, heroSubtitleSuffix: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Partner A Initial (Circle 1)</label>
            <input
              type="text"
              maxLength={4}
              value={loveWrapped.partnerAInitial}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, partnerAInitial: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Partner B Initial (Circle 2)</label>
            <input
              type="text"
              maxLength={4}
              value={loveWrapped.partnerBInitial}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, partnerBInitial: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Footer Heading</label>
            <input
              type="text"
              value={loveWrapped.footerTitle}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, footerTitle: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 space-y-1">
            <label className="block text-xs font-medium text-slate-300">Footer Subtitle</label>
            <input
              type="text"
              value={loveWrapped.footerSubtitle}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, footerSubtitle: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Quick Stats Bar & Communication Breakdown */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Quick Stats Bar &amp; Communication Breakdown</h2>
          <p className="text-xs text-slate-400">
            Quick Stats auto-sync from matching tiles below if left blank. Configure partner names, word counts, and bar percentages.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="block text-xs text-slate-400">Messages Override</label>
            <input
              type="text"
              placeholder="Auto from Total Messages"
              value={loveWrapped.quickMessages}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, quickMessages: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-sm text-slate-100 placeholder-slate-600 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs text-slate-400">Calls Override</label>
            <input
              type="text"
              placeholder="Auto from Total Calls"
              value={loveWrapped.quickCalls}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, quickCalls: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-sm text-slate-100 placeholder-slate-600 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs text-slate-400">Love Words Override</label>
            <input
              type="text"
              placeholder="Auto from I Love You Count"
              value={loveWrapped.quickLoveWords}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, quickLoveWords: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-sm text-slate-100 placeholder-slate-600 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs text-slate-400">Days Together Override</label>
            <input
              type="text"
              placeholder="Auto from Days Together"
              value={loveWrapped.quickDaysTogether}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, quickDaysTogether: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-sm text-slate-100 placeholder-slate-600 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-2">
            <div className="text-xs font-semibold text-pink-300">👩 Partner A</div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Name"
                value={loveWrapped.partnerAName}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, partnerAName: e.target.value })}
                disabled={disabled}
                className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <input
                type="text"
                placeholder="Words (auto if blank)"
                value={loveWrapped.partnerAWords}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, partnerAWords: e.target.value })}
                disabled={disabled}
                className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Bar %"
                value={loveWrapped.partnerAPercent}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, partnerAPercent: Number(e.target.value) || 0 })}
                disabled={disabled}
                className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-2">
            <div className="text-xs font-semibold text-sky-300">👨 Partner B</div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Name"
                value={loveWrapped.partnerBName}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, partnerBName: e.target.value })}
                disabled={disabled}
                className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <input
                type="text"
                placeholder="Words (auto if blank)"
                value={loveWrapped.partnerBWords}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, partnerBWords: e.target.value })}
                disabled={disabled}
                className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Bar %"
                value={loveWrapped.partnerBPercent}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, partnerBPercent: Number(e.target.value) || 0 })}
                disabled={disabled}
                className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
              />
            </div>
          </div>
        </div>
      </section>

      {/* All Love Wrapped Tiles */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Stats Tiles ({stats.length})</h2>
            <p className="text-xs text-slate-400">
              Edit every tile&apos;s icon, title, value, subtitle, type, and progress max — or add/remove tiles.
            </p>
          </div>
          <button
            type="button"
            onClick={addStatTile}
            disabled={disabled}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white transition"
          >
            + Add Tile
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {stats.map((tile, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={tile.icon}
                  onChange={(e) => updateStat(idx, { icon: e.target.value })}
                  disabled={disabled}
                  title="Emoji icon"
                  className="w-12 text-center rounded border border-slate-800 bg-slate-900 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={tile.title}
                  onChange={(e) => updateStat(idx, { title: e.target.value })}
                  disabled={disabled}
                  placeholder="Tile Title"
                  className="flex-1 rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-sm font-medium text-slate-100"
                />
                <select
                  value={tile.type}
                  onChange={(e) => updateStat(idx, { type: e.target.value as StatTileType })}
                  disabled={disabled}
                  className="rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs text-slate-300"
                >
                  {STAT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeStatTile(idx)}
                  disabled={disabled}
                  className="text-xs text-rose-400 hover:text-rose-300 px-1.5 py-1"
                  title="Remove tile"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={tile.value}
                  onChange={(e) => updateStat(idx, { value: e.target.value })}
                  disabled={disabled}
                  placeholder="Value (e.g. 365, 25 Dec)"
                  className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-sky-200 placeholder-slate-500"
                />
                <input
                  type="text"
                  value={tile.subtitle}
                  onChange={(e) => updateStat(idx, { subtitle: e.target.value })}
                  disabled={disabled}
                  placeholder="Subtitle"
                  className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 placeholder-slate-500"
                />
              </div>

              {tile.type === 'progress' && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>Progress Max:</span>
                  <input
                    type="number"
                    min={1}
                    value={tile.max ?? 100}
                    onChange={(e) => updateStat(idx, { max: Number(e.target.value) || 100 })}
                    disabled={disabled}
                    className="w-32 rounded border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
