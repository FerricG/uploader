import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SITE_METADATA,
  IMAGE_SLOTS,
  SONG_SLOTS,
  mergeSiteMetadataWithDefaults,
  type SiteMetadata,
  type SongMetadata,
} from './types/metadata';
import {
  SAFE_BATCH_BYTES,
  compressImageIfNeeded,
  planUploadBatches,
} from './utils/uploadBatcher';
import { LockAndBrandingTab } from './components/LockAndBrandingTab';
import { MediaAndSongsTab } from './components/MediaAndSongsTab';
import { LoveWrappedTab } from './components/LoveWrappedTab';
import { QuizTab } from './components/QuizTab';
import { TerminalTab } from './components/TerminalTab';

type TabKey = 'lock' | 'media' | 'wrapped' | 'quiz' | 'terminal';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'lock', label: '🔐 Open Word & Branding' },
  { key: 'media', label: '🖼️ Images & Songs' },
  { key: 'wrapped', label: '📊 Love Wrapped & Tiles' },
  { key: 'quiz', label: '🧠 Love Quiz' },
  { key: 'terminal', label: '💻 Terminal of Love' },
];

interface ServerStatus {
  ok: boolean;
  githubConfigured: boolean;
  requiresSecret: boolean;
  target: {
    owner: string;
    repo: string;
    branch: string;
  };
  metadata?: Partial<SiteMetadata> | null;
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
  const [activeTab, setActiveTab] = useState<TabKey>('lock');
  const [metadata, setMetadata] = useState<SiteMetadata>(() =>
    mergeSiteMetadataWithDefaults(null),
  );
  const [imageSlots, setImageSlots] = useState<(File | null)[]>(
    () => Array(IMAGE_SLOTS.length).fill(null),
  );
  const [songSlots, setSongSlots] = useState<(File | null)[]>(
    () => Array(SONG_SLOTS.length).fill(null),
  );

  const [uploadSecret, setUploadSecret] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [result, setResult] = useState<UploadResult | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);
  const [remoteLoaded, setRemoteLoaded] = useState(false);

  const loadFromGitHub = useCallback(
    async (secretOverride?: string) => {
      setLoadingRemote(true);
      try {
        const headers: Record<string, string> = {};
        const secret = (secretOverride ?? uploadSecret).trim();
        if (secret) headers['x-upload-secret'] = secret;

        const res = await fetch('/api/upload?includeMetadata=1', { headers });
        const raw = await res.text();
        const data = raw ? (JSON.parse(raw) as ServerStatus & { error?: string }) : null;

        if (!res.ok) {
          setResult({
            type: 'error',
            message: data?.error || `Failed to load site data (HTTP ${res.status})`,
          });
          return;
        }

        if (data) {
          setServerStatus(data);
          setApiReachable(true);
          if (data.metadata) {
            setMetadata(mergeSiteMetadataWithDefaults(data.metadata));
            setRemoteLoaded(true);
          }
        }
      } catch (err) {
        setResult({
          type: 'error',
          message: err instanceof Error ? err.message : String(err),
        });
      } finally {
        setLoadingRemote(false);
      }
    },
    [uploadSecret],
  );

  useEffect(() => {
    let active = true;
    fetch('/api/upload')
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const status = (await res.json()) as ServerStatus;
        if (!active) return;
        setServerStatus(status);
        setApiReachable(true);
        if (status.githubConfigured && !status.requiresSecret) {
          await loadFromGitHub('');
        }
      })
      .catch(() => {
        if (active) setApiReachable(false);
      });
    return () => {
      active = false;
    };
  }, [loadFromGitHub]);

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

  const handleSongMetaChange = (index: number, patch: Partial<SongMetadata>) => {
    setMetadata((prev) => {
      const nextSongs = [...prev.songs];
      nextSongs[index] = { ...nextSongs[index], ...patch };
      return { ...prev, songs: nextSongs };
    });
  };

  const handleResetDefaults = () => {
    setMetadata(mergeSiteMetadataWithDefaults(DEFAULT_SITE_METADATA));
    setResult(null);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) return;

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

      const batches = planUploadBatches(optimizedImages, songSlots, true);
      const committedFiles: string[] = [];
      let lastCommitUrl: string | undefined;

      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        setUploadProgress(
          batches.length > 1
            ? `Uploading batch ${i + 1} of ${batches.length}...`
            : 'Committing changes to GitHub...',
        );

        const formData = new FormData();
        batch.images.forEach(({ file }) => formData.append('images', file));
        batch.songs.forEach(({ file }) => formData.append('songs', file));
        formData.append('imageSlots', JSON.stringify(batch.images.map((item) => item.slot)));
        formData.append('songSlots', JSON.stringify(batch.songs.map((item) => item.slot)));

        if (batch.includeMetadata) {
          formData.append('metadata', JSON.stringify(metadata));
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
            : 'Site content and media committed to GitHub successfully.',
        commitUrl: lastCommitUrl,
        filesCommitted: Array.from(new Set(committedFiles)),
      });
      setImageSlots(Array(IMAGE_SLOTS.length).fill(null));
      setSongSlots(Array(SONG_SLOTS.length).fill(null));
      setRemoteLoaded(true);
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
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Love OS — Full Site CMS &amp; Uploader
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Edit the open word, images, songs, Love Wrapped tiles, Love Quiz, and Terminal of Love commands directly in GitHub.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {serverStatus && (
              <span className="text-xs px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-mono">
                {serverStatus.target.owner}/{serverStatus.target.repo}@{serverStatus.target.branch}
              </span>
            )}
            <button
              type="button"
              onClick={() => loadFromGitHub()}
              disabled={loadingRemote || uploading || !serverStatus?.githubConfigured}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-medium text-slate-200 transition cursor-pointer"
            >
              {loadingRemote ? 'Loading...' : remoteLoaded ? '↻ Sync from GitHub' : 'Load Live Data'}
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              disabled={uploading}
              className="px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 text-xs text-slate-400 hover:text-slate-200 transition cursor-pointer"
            >
              Reset Defaults
            </button>
          </div>
        </header>

        {apiReachable === false && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            <strong>API endpoint unreachable:</strong> Could not reach <code>/api/upload</code>. If running locally, start with <code>vercel dev</code> instead of <code>npm run dev</code>.
          </div>
        )}

        {serverStatus && !serverStatus.githubConfigured && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <strong>Configuration required:</strong> <code>GITHUB_PAT</code> is not set on the server. Add a valid GitHub Personal Access Token with <code>repo</code> / <code>Contents: Read and write</code> permission to your environment variables.
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <form onSubmit={handleUpload} className="space-y-6">
          {activeTab === 'lock' && (
            <LockAndBrandingTab
              lockScreen={metadata.lockScreen}
              desktop={metadata.desktop}
              disabled={uploading}
              onLockScreenChange={(lockScreen) => setMetadata((prev) => ({ ...prev, lockScreen }))}
              onDesktopChange={(desktop) => setMetadata((prev) => ({ ...prev, desktop }))}
            />
          )}

          {activeTab === 'media' && (
            <MediaAndSongsTab
              imageSlots={imageSlots}
              imagePreviews={imagePreviews}
              songSlots={songSlots}
              songs={metadata.songs}
              loveWrapped={metadata.loveWrapped}
              disabled={uploading}
              onSingleImageChange={handleSingleImageChange}
              onBulkImagesChange={handleBulkImagesChange}
              onSingleSongChange={handleSingleSongChange}
              onSongMetaChange={handleSongMetaChange}
              onLoveWrappedChange={(loveWrapped) => setMetadata((prev) => ({ ...prev, loveWrapped }))}
              formatBytes={formatBytes}
            />
          )}

          {activeTab === 'wrapped' && (
            <LoveWrappedTab
              loveWrapped={metadata.loveWrapped}
              stats={metadata.stats}
              disabled={uploading}
              onLoveWrappedChange={(loveWrapped) => setMetadata((prev) => ({ ...prev, loveWrapped }))}
              onStatsChange={(stats) => setMetadata((prev) => ({ ...prev, stats }))}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizTab
              quiz={metadata.quiz}
              disabled={uploading}
              onChange={(quiz) => setMetadata((prev) => ({ ...prev, quiz }))}
            />
          )}

          {activeTab === 'terminal' && (
            <TerminalTab
              terminal={metadata.terminal}
              disabled={uploading}
              onChange={(terminal) => setMetadata((prev) => ({ ...prev, terminal }))}
            />
          )}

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
                Selected media payload:{' '}
                <span className="text-slate-200 font-medium">{formatBytes(totalBytes)}</span>
                {totalBytes > SAFE_BATCH_BYTES && (
                  <span className="text-sky-400 ml-1">
                    (auto-batched under {formatBytes(SAFE_BATCH_BYTES)} per request for Vercel)
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="px-6 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 text-sm font-semibold text-white transition cursor-pointer disabled:cursor-not-allowed"
              >
                {uploading ? (uploadProgress || 'Committing...') : 'Publish Changes to GitHub'}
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
