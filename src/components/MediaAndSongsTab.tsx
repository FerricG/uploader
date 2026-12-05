import React from 'react';
import {
  IMAGE_SLOTS,
  SONG_SLOTS,
  type LoveWrappedConfig,
  type SongMetadata,
} from '../types/metadata';

interface Props {
  imageSlots: (File | null)[];
  imagePreviews: (string | null)[];
  songSlots: (File | null)[];
  songs: SongMetadata[];
  loveWrapped: LoveWrappedConfig;
  disabled: boolean;
  onSingleImageChange: (index: number, file: File | null) => void;
  onBulkImagesChange: (files: FileList | null) => void;
  onSingleSongChange: (index: number, file: File | null) => void;
  onSongMetaChange: (index: number, patch: Partial<SongMetadata>) => void;
  onLoveWrappedChange: (next: LoveWrappedConfig) => void;
  formatBytes: (bytes: number) => string;
}

export const MediaAndSongsTab: React.FC<Props> = ({
  imageSlots,
  imagePreviews,
  songSlots,
  songs,
  loveWrapped,
  disabled,
  onSingleImageChange,
  onBulkImagesChange,
  onSingleSongChange,
  onSongMetaChange,
  onLoveWrappedChange,
  formatBytes,
}) => {
  const selectedImagesCount = imageSlots.filter(Boolean).length;
  const selectedSongsCount = songSlots.filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Collage & Memories Modal */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Memories Collage &amp; Modal Text</h2>
          <p className="text-xs text-slate-400">
            Upload <code>collage.jpg</code> (shown when clicking the Memories heart button) and customize its caption.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">{IMAGE_SLOTS[0].label}</span>
              <span className="font-mono text-slate-500">{IMAGE_SLOTS[0].name}</span>
            </div>
            {imagePreviews[0] ? (
              <div className="relative h-36 rounded-md overflow-hidden bg-slate-900 border border-slate-800">
                <img src={imagePreviews[0]} alt="Collage preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => onSingleImageChange(0, null)}
                  disabled={disabled}
                  className="absolute top-1.5 right-1.5 rounded bg-slate-950/80 px-2 py-0.5 text-xs text-rose-300 hover:bg-rose-950"
                >
                  Remove
                </button>
              </div>
            ) : (
              <label className="h-36 rounded-md border border-dashed border-slate-700 hover:border-sky-500/60 flex flex-col items-center justify-center text-xs text-slate-400 cursor-pointer transition">
                <span>Upload collage.jpg</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={disabled}
                  onChange={(e) => onSingleImageChange(0, e.target.files?.[0] ?? null)}
                />
              </label>
            )}
            {imageSlots[0] && (
              <p className="text-[11px] text-slate-400 truncate">
                {imageSlots[0].name} ({formatBytes(imageSlots[0].size)})
              </p>
            )}
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-300">Memories Section Title</label>
              <input
                type="text"
                value={loveWrapped.memoriesTitle}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, memoriesTitle: e.target.value })}
                disabled={disabled}
                className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-300">Heart Button Label</label>
              <input
                type="text"
                value={loveWrapped.memoriesButtonText}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, memoriesButtonText: e.target.value })}
                disabled={disabled}
                className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-300">Collage Overlay Title</label>
              <input
                type="text"
                value={loveWrapped.collageTitle}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, collageTitle: e.target.value })}
                disabled={disabled}
                className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-300">Collage Overlay Subtitle</label>
              <input
                type="text"
                value={loveWrapped.collageSubtitle}
                onChange={(e) => onLoveWrappedChange({ ...loveWrapped, collageSubtitle: e.target.value })}
                disabled={disabled}
                className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Memory Cards (Paired Image + Song + Metadata) */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Memory Music Cards ({selectedImagesCount}/{IMAGE_SLOTS.length} images, {selectedSongsCount}/{SONG_SLOTS.length} songs)
            </h2>
            <p className="text-xs text-slate-400">
              Each flip card pairs <code>memoryN.jpg</code> with <code>songN.mp3</code>, its title, artist, and optional Spotify URL.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer transition self-start">
            <span>Bulk Select All 7 Images</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              disabled={disabled}
              onChange={(e) => onBulkImagesChange(e.target.files)}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 border-b border-slate-800">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Gallery Section Title</label>
            <input
              type="text"
              value={loveWrapped.galleryTitle}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, galleryTitle: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300">Gallery Section Subtitle</label>
            <input
              type="text"
              value={loveWrapped.gallerySubtitle}
              onChange={(e) => onLoveWrappedChange({ ...loveWrapped, gallerySubtitle: e.target.value })}
              disabled={disabled}
              className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-4">
          {SONG_SLOTS.map((songSlot, idx) => {
            const imgIdx = idx + 1;
            const imgSlot = IMAGE_SLOTS[imgIdx];
            const imgFile = imageSlots[imgIdx];
            const imgPreview = imagePreviews[imgIdx];
            const songFile = songSlots[idx];
            const songMeta = songs[idx] ?? { title: '', artist: '', filename: songSlot.name, spotifyUrl: '' };

            return (
              <div
                key={songSlot.name}
                className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
              >
                {/* Memory Image Slot */}
                <div className="md:col-span-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">Card {idx + 1} Photo</span>
                    <span className="font-mono text-slate-500">{imgSlot.name}</span>
                  </div>
                  {imgPreview ? (
                    <div className="relative h-24 rounded-md overflow-hidden bg-slate-900 border border-slate-800">
                      <img src={imgPreview} alt={imgSlot.label} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => onSingleImageChange(imgIdx, null)}
                        disabled={disabled}
                        className="absolute top-1 right-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-[11px] text-rose-300"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="h-24 rounded-md border border-dashed border-slate-700 hover:border-sky-500/60 flex items-center justify-center text-xs text-slate-400 cursor-pointer transition">
                      <span>Choose image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={disabled}
                        onChange={(e) => onSingleImageChange(imgIdx, e.target.files?.[0] ?? null)}
                      />
                    </label>
                  )}
                  {imgFile && (
                    <div className="text-[11px] text-slate-400 truncate">
                      {imgFile.name} ({formatBytes(imgFile.size)})
                    </div>
                  )}
                </div>

                {/* Song File + Metadata */}
                <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2 flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400 w-20 shrink-0">{songSlot.name}</span>
                    <label className="flex-1 truncate rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:border-sky-500/60 cursor-pointer transition">
                      {songFile ? `${songFile.name} (${formatBytes(songFile.size)})` : 'Choose audio file (.mp3, .wav, .ogg)...'}
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        disabled={disabled}
                        onChange={(e) => onSingleSongChange(idx, e.target.files?.[0] ?? null)}
                      />
                    </label>
                    {songFile && (
                      <button
                        type="button"
                        onClick={() => onSingleSongChange(idx, null)}
                        disabled={disabled}
                        className="text-xs text-rose-400 hover:text-rose-300 px-2 py-1"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    placeholder={`Song ${idx + 1} Title`}
                    value={songMeta.title}
                    onChange={(e) => onSongMetaChange(idx, { title: e.target.value })}
                    disabled={disabled}
                    className="rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                  />

                  <input
                    type="text"
                    placeholder={`Song ${idx + 1} Artist`}
                    value={songMeta.artist}
                    onChange={(e) => onSongMetaChange(idx, { artist: e.target.value })}
                    disabled={disabled}
                    className="rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                  />

                  <input
                    type="url"
                    placeholder="Optional Spotify URL (opens Spotify instead of local audio if set)"
                    value={songMeta.spotifyUrl ?? ''}
                    onChange={(e) => onSongMetaChange(idx, { spotifyUrl: e.target.value })}
                    disabled={disabled}
                    className="sm:col-span-2 rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
