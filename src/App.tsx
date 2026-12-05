import React, { useEffect, useMemo, useState } from 'react';
import {
  SAFE_BATCH_BYTES,
  compressImageIfNeeded,
  planUploadBatches,
} from './utils/uploadBatcher';

const IMAGE_SLOTS = [
  { name: 'collage.jpg', label: 'Collage Cover' },
  { name: 'memory1.jpg', label: 'Memory 1' },
  { name: 'memory2.jpg', label: 'Memory 2' },
  { name: 'memory3.jpg', label: 'Memory 3' },
  { name: 'memory4.jpg', label: 'Memory 4' },
  { name: 'memory5.jpg', label: 'Memory 5' },
  { name: 'memory6.jpg', label: 'Memory 6' },
] as const;

const SONG_SLOTS = [
  { name: 'song1.mp3', label: 'Song 1' },
  { name: 'song2.mp3', label: 'Song 2' },
  { name: 'song3.mp3', label: 'Song 3' },
  { name: 'song4.mp3', label: 'Song 4' },
  { name: 'song5.mp3', label: 'Song 5' },
  { name: 'song6.mp3', label: 'Song 6' },
] as const;

const STATS_TILE_META = [
  { title: 'Days Together', type: 'counter', icon: '📅' },
  { title: 'Relationship Started', type: 'date', icon: '🌟' },
  { title: 'First Date', type: 'date', icon: '🎄' },
  { title: 'First Kiss', type: 'location', icon: '💋' },
  { title: 'First Hug', type: 'location', icon: '🤗' },
  { title: 'Best Day', type: 'date', icon: '🎉' },
  { title: 'Most Used Word', type: 'text', icon: '💬' },
  { title: 'Total Messages', type: 'progress', icon: '📱' },
  { title: 'Her Words', type: 'progress', icon: '👩‍💋‍👨' },
  { title: 'His Words', type: 'progress', icon: '👨‍💋‍👩' },
  { title: 'Reels Shared', type: 'progress', icon: '🎬' },
  { title: 'Love Count', type: 'progress', icon: '❤️' },
] as const;

interface ServerStatus {
  ok: boolean;
  githubConfigured: boolean;
  requiresSecret: boolean;
  target: {
    owner: string;
    repo: string;
    branch: string;
  };
}

interface UploadResult {
  type: 'success' | 'error';
  message: string;
  code?: string;
  commitUrl?: string;
  filesCommitted?: string[];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Uploader() {
  const [imageSlots, setImageSlots] = useState<(File | null)[]>(
    () => Array(IMAGE_SLOTS.length).fill(null),
  );
  const [songSlots, setSongSlots] = useState<(File | null)[]>(
    () => Array(SONG_SLOTS.length).fill(null),
  );
  const [songTitles, setSongTitles] = useState<string[]>(() => Array(SONG_SLOTS.length).fill(''));
  const [songArtists, setSongArtists] = useState<string[]>(() => Array(SONG_SLOTS.length).fill(''));
  const [statsValues, setStatsValues] = useState<string[]>(
    () => Array(STATS_TILE_META.length).fill(''),
  );
  const [uploadSecret, setUploadSecret] = useState('');

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [result, setResult] = useState<UploadResult | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/upload')
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as ServerStatus;
        if (active) {
          setServerStatus(data);
          setApiReachable(true);
        }
      })
      .catch(() => {
        if (active) setApiReachable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const imagePreviews = useMemo(
    () => imageSlots.map((file) => (file ? URL.createObjectURL(file) : null)),
    [imageSlots],
  );

  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [imagePreviews]);

  const totalBytes = useMemo(() => {
    const imgBytes = imageSlots.reduce((sum, f) => sum + (f ? f.size : 0), 0);
    const songBytes = songSlots.reduce((sum, f) => sum + (f ? f.size : 0), 0);
    return imgBytes + songBytes;
  }, [imageSlots, songSlots]);

  const selectedImagesCount = imageSlots.filter(Boolean).length;
  const selectedSongsCount = songSlots.filter(Boolean).length;
  const hasMetadataChanges =
    songTitles.some((v) => v.trim().length > 0) ||
    songArtists.some((v) => v.trim().length > 0) ||
    statsValues.some((v) => v.trim().length > 0);

  const canSubmit =
    !uploading &&
    (selectedImagesCount > 0 || selectedSongsCount > 0 || hasMetadataChanges);

  const handleSingleImageChange = (index: number, file: File | null) => {
    setImageSlots((prev) => {
      const next = [...prev];
      next[index] = file;
      return next;
    });
  };

  const handleBulkImagesChange = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files).slice(0, IMAGE_SLOTS.length);
    setImageSlots((prev) => {
      const next = [...prev];
      list.forEach((file, idx) => {
        next[idx] = file;
      });
      return next;
    });
  };

  const handleSingleSongChange = (index: number, file: File | null) => {
    setSongSlots((prev) => {
      const next = [...prev];
      next[index] = file;
      return next;
    });
  };

  const handleTitleChange = (index: number, value: string) => {
    setSongTitles((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleArtistChange = (index: number, value: string) => {
    setSongArtists((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleStatValueChange = (index: number, value: string) => {
    setStatsValues((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setUploading(true);
    setResult(null);
    setUploadProgress('Preparing files...');

    const headers: Record<string, string> = {};
    if (uploadSecret.trim()) {
      headers['x-upload-secret'] = uploadSecret.trim();
    }

    try {
      const optimizedImages = await Promise.all(
        imageSlots.map((file) => (file ? compressImageIfNeeded(file) : Promise.resolve(null))),
      );

      const batches = planUploadBatches(optimizedImages, songSlots, hasMetadataChanges);
      const committedFiles: string[] = [];
      let lastCommitUrl: string | undefined;

      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        setUploadProgress(
          batches.length > 1
            ? `Uploading batch ${i + 1} of ${batches.length}...`
            : 'Uploading to GitHub...',
        );

        const formData = new FormData();
        batch.images.forEach(({ file }) => formData.append('images', file));
        batch.songs.forEach(({ file }) => formData.append('songs', file));
        formData.append('imageSlots', JSON.stringify(batch.images.map((item) => item.slot)));
        formData.append('songSlots', JSON.stringify(batch.songs.map((item) => item.slot)));

        if (batch.includeMetadata) {
          formData.append('songTitles', JSON.stringify(songTitles));
          formData.append('songArtists', JSON.stringify(songArtists));
          formData.append('statsValues', JSON.stringify(statsValues));
        } else {
          formData.append('songTitles', '[]');
          formData.append('songArtists', '[]');
          formData.append('statsValues', '[]');
        }

        const res = await fetch('/api/upload', {
          method: 'POST',
          headers,
          body: formData,
        });

        const rawText = await res.text();
        let parsed: Record<string, unknown> = {};
        try {
          parsed = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
        } catch {
          parsed = { error: rawText || `Server returned HTTP ${res.status}` };
        }

        if (!res.ok) {
          const batchPrefix = batches.length > 1 ? `Batch ${i + 1}/${batches.length} failed: ` : '';
          setResult({
            type: 'error',
            message: `${batchPrefix}${String(parsed.error ?? `Upload failed (HTTP ${res.status})`)}`,
            code: typeof parsed.code === 'string' ? parsed.code : undefined,
          });
          return;
        }

        if (typeof parsed.commitUrl === 'string') {
          lastCommitUrl = parsed.commitUrl;
        }
        if (Array.isArray(parsed.filesCommitted)) {
          committedFiles.push(...(parsed.filesCommitted as string[]));
        }
      }

      setResult({
        type: 'success',
        message:
          batches.length > 1
            ? `Uploaded in ${batches.length} batches to GitHub successfully.`
            : 'Files and metadata uploaded to GitHub successfully.',
        commitUrl: lastCommitUrl,
        filesCommitted: Array.from(new Set(committedFiles)),
      });
      setImageSlots(Array(IMAGE_SLOTS.length).fill(null));
      setSongSlots(Array(SONG_SLOTS.length).fill(null));
      setSongTitles(Array(SONG_SLOTS.length).fill(''));
      setSongArtists(Array(SONG_SLOTS.length).fill(''));
      setStatsValues(Array(STATS_TILE_META.length).fill(''));
    } catch (err) {
      setResult({
        type: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setUploading(false);
      setUploadProgress('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Love OS Content Uploader
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Upload images, audio tracks, and metadata directly to GitHub in a single atomic commit.
            </p>
          </div>
          {serverStatus && (
            <div className="text-xs px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 self-start sm:self-auto">
              Target: <span className="font-mono text-sky-400">{serverStatus.target.owner}/{serverStatus.target.repo}@{serverStatus.target.branch}</span>
            </div>
          )}
        </header>

        {apiReachable === false && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            <strong>API endpoint unreachable:</strong> Could not reach <code>/api/upload</code>. If running locally, start the app with <code>vercel dev</code> instead of <code>npm run dev</code>.
          </div>
        )}

        {serverStatus && !serverStatus.githubConfigured && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <strong>Configuration required:</strong> <code>GITHUB_PAT</code> is not set on the server. Add a valid GitHub Personal Access Token with <code>repo</code> / <code>Contents: Read and write</code> permission to your environment variables.
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-8">
          {/* Images Section */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-white">Images ({selectedImagesCount}/{IMAGE_SLOTS.length})</h2>
                <p className="text-xs text-slate-400">
                  Assign files to specific slots or bulk-select up to {IMAGE_SLOTS.length} images.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer transition">
                <span>Bulk Select Images</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => handleBulkImagesChange(e.target.files)}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {IMAGE_SLOTS.map((slot, idx) => {
                const file = imageSlots[idx];
                const preview = imagePreviews[idx];
                return (
                  <div
                    key={slot.name}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{slot.label}</span>
                      <span className="font-mono text-slate-500">{slot.name}</span>
                    </div>

                    {preview ? (
                      <div className="relative h-28 rounded-md overflow-hidden bg-slate-900 border border-slate-800">
                        <img
                          src={preview}
                          alt={slot.label}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleSingleImageChange(idx, null)}
                          disabled={uploading}
                          className="absolute top-1.5 right-1.5 rounded bg-slate-950/80 px-2 py-0.5 text-xs text-rose-300 hover:bg-rose-950 transition"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <label className="h-28 rounded-md border border-dashed border-slate-700 hover:border-sky-500/60 flex flex-col items-center justify-center text-xs text-slate-400 cursor-pointer transition">
                        <span>Click to choose image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploading}
                          onChange={(e) => handleSingleImageChange(idx, e.target.files?.[0] ?? null)}
                        />
                      </label>
                    )}

                    {file && (
                      <div className="text-[11px] text-slate-400 truncate">
                        {file.name} ({formatBytes(file.size)})
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Songs Section */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Songs &amp; Track Details ({selectedSongsCount}/{SONG_SLOTS.length})</h2>
              <p className="text-xs text-slate-400">
                Leave title or artist blank to preserve existing values in <code>metadata.json</code>.
              </p>
            </div>

            <div className="space-y-3">
              {SONG_SLOTS.map((slot, idx) => {
                const file = songSlots[idx];
                return (
                  <div
                    key={slot.name}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                  >
                    <div className="md:col-span-4 flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-200">{slot.label}</span>
                        <span className="font-mono text-slate-500">{slot.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="flex-1 truncate rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:border-sky-500/60 cursor-pointer transition">
                          {file ? `${file.name} (${formatBytes(file.size)})` : 'Choose audio file...'}
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            disabled={uploading}
                            onChange={(e) => handleSingleSongChange(idx, e.target.files?.[0] ?? null)}
                          />
                        </label>
                        {file && (
                          <button
                            type="button"
                            onClick={() => handleSingleSongChange(idx, null)}
                            disabled={uploading}
                            className="text-xs text-rose-400 hover:text-rose-300 px-1.5 py-1"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="md:col-span-4">
                      <input
                        className="w-full rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                        type="text"
                        placeholder={`Song ${idx + 1} Title`}
                        value={songTitles[idx]}
                        onChange={(e) => handleTitleChange(idx, e.target.value)}
                        disabled={uploading}
                      />
                    </div>

                    <div className="md:col-span-4">
                      <input
                        className="w-full rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                        type="text"
                        placeholder={`Song ${idx + 1} Artist`}
                        value={songArtists[idx]}
                        onChange={(e) => handleArtistChange(idx, e.target.value)}
                        disabled={uploading}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Stats Section */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Stats Tiles Values</h2>
              <p className="text-xs text-slate-400">
                Only filled fields will update; blank fields keep their current values.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STATS_TILE_META.map(({ title, type, icon }, idx) => (
                <div key={title} className="space-y-1">
                  <label className="flex items-center justify-between text-xs font-medium text-slate-300">
                    <span>
                      {icon} {title}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">{type}</span>
                  </label>
                  <input
                    className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                    type="text"
                    placeholder={`Enter ${type} value`}
                    value={statsValues[idx]}
                    onChange={(e) => handleStatValueChange(idx, e.target.value)}
                    disabled={uploading}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Auth + Submit Bar */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            {serverStatus?.requiresSecret && (
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-300">
                  Upload Secret (required by server)
                </label>
                <input
                  type="password"
                  value={uploadSecret}
                  onChange={(e) => setUploadSecret(e.target.value)}
                  placeholder="Enter UPLOAD_SECRET"
                  disabled={uploading}
                  className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-xs text-slate-400">
                Total file payload:{' '}
                <span className="text-slate-200 font-medium">
                  {formatBytes(totalBytes)}
                </span>
                {totalBytes > SAFE_BATCH_BYTES && (
                  <span className="text-sky-400 ml-1">
                    (auto-batched under {formatBytes(SAFE_BATCH_BYTES)} per request for Vercel)
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className="px-6 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 text-sm font-semibold text-white transition cursor-pointer disabled:cursor-not-allowed"
              >
                {uploading ? (uploadProgress || 'Uploading to GitHub...') : 'Upload & Commit'}
              </button>
            </div>
          </section>
        </form>

        {result && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-sm ${
              result.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            <p className="font-medium">
              {result.type === 'success' ? result.message : `Upload failed: ${result.message}`}
            </p>
            {result.code && (
              <p className="text-xs opacity-80 mt-1 font-mono">Code: {result.code}</p>
            )}
            {result.commitUrl && (
              <p className="mt-2 text-xs">
                Commit:{' '}
                <a
                  href={result.commitUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-emerald-300 hover:text-emerald-200"
                >
                  {result.commitUrl}
                </a>
              </p>
            )}
            {result.filesCommitted && result.filesCommitted.length > 0 && (
              <ul className="mt-2 text-xs list-disc list-inside space-y-0.5 opacity-90">
                {result.filesCommitted.map((f) => (
                  <li key={f} className="font-mono">{f}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
