import crypto from 'node:crypto';

export const EXPECTED_IMAGE_NAMES = [
  'collage.jpg',
  'memory1.jpg',
  'memory2.jpg',
  'memory3.jpg',
  'memory4.jpg',
  'memory5.jpg',
  'memory6.jpg',
] as const;

export const EXPECTED_SONG_NAMES = [
  'song1.mp3',
  'song2.mp3',
  'song3.mp3',
  'song4.mp3',
  'song5.mp3',
  'song6.mp3',
] as const;

export interface StatTileDefinition {
  title: string;
  subtitle: string;
  icon: string;
  type: 'counter' | 'date' | 'location' | 'text' | 'progress';
  max?: number;
}

export const STATS_TILES: readonly StatTileDefinition[] = [
  { title: 'Days Together', subtitle: 'and counting... 💕', icon: '📅', type: 'counter' },
  { title: 'Relationship Started', subtitle: 'best decision ever', icon: '🌟', type: 'date' },
  { title: 'First Date', subtitle: 'Christmas magic ✨', icon: '🎄', type: 'date' },
  { title: 'First Kiss', subtitle: 'butterflies everywhere', icon: '💋', type: 'location' },
  { title: 'First Hug', subtitle: 'home in your arms', icon: '🤗', type: 'location' },
  { title: 'Best Day', subtitle: 'guess what happened... 😉', icon: '🎉', type: 'date' },
  { title: 'Most Used Word', subtitle: 'so stubborn! 😂', icon: '💬', type: 'text' },
  { title: 'Total Messages', subtitle: 'never running out of words', icon: '📱', type: 'progress', max: 700000 },
  { title: 'Her Words', subtitle: 'always has more to say 💖', icon: '👩‍💋‍👨', type: 'progress', max: 40000 },
  { title: 'His Words', subtitle: 'quality over quantity 😎', icon: '👨‍💋‍👩', type: 'progress', max: 40000 },
  { title: 'Reels Shared', subtitle: 'sharing laughs daily', icon: '🎬', type: 'progress', max: 20000 },
  { title: 'Love Count', subtitle: 'never enough I love yous', icon: '❤️', type: 'progress', max: 15000 },
  { title: 'I Love You Count', subtitle: 'the perfect number 😏', icon: '💘', type: 'counter' },
  { title: 'Busiest Day', subtitle: 'starting weeks with love', icon: '📆', type: 'text' },
  { title: 'Longest Call', subtitle: "time flies when you're happy", icon: '📞', type: 'counter' },
  { title: 'Total Calls', subtitle: 'hearing your voice daily', icon: '☎️', type: 'progress', max: 500 },
  { title: 'Emojis Sent', subtitle: 'expressing love in pixels', icon: '😍', type: 'progress', max: 5000 },
  { title: 'Top Song', subtitle: 'our repeat anthem', icon: '🎵', type: 'text' },
] as const;

export const METADATA_PATH = 'public/files/database/metadata.json';

export interface SongMetadata {
  title: string;
  artist: string;
  filename: string;
  spotifyUrl?: string;
}

export interface StatMetadata extends StatTileDefinition {
  value: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  emoji: string;
}

export interface TerminalCustomCommand {
  command: string;
  description: string;
  output: string[];
}

export interface CombinedMetadata {
  lockScreen?: {
    title?: string;
    subtitle?: string;
    promptText?: string;
    unlockWord?: string;
    footerText?: string;
  };
  desktop?: {
    brandName?: string;
    wrappedAppName?: string;
    quizAppName?: string;
    terminalAppName?: string;
  };
  loveWrapped?: Record<string, string | number>;
  songs: SongMetadata[];
  stats: StatMetadata[];
  quiz?: {
    title?: string;
    questions?: QuizQuestion[];
  };
  terminal?: {
    title?: string;
    welcomeLines?: string[];
    statsLines?: Record<string, string>;
    lists?: Record<string, string[]>;
    customCommands?: TerminalCustomCommand[];
  };
}

export interface GitHubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  uploadSecret: string | null;
}

export class ApiError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function normalizeEnvSecret(raw: string | undefined): string {
  if (!raw) return '';
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

export function getGitHubConfig(env: NodeJS.ProcessEnv = process.env): GitHubConfig {
  const token = normalizeEnvSecret(env.GITHUB_PAT);
  const owner = normalizeEnvSecret(env.GITHUB_OWNER) || 'FerricG';
  const repo = normalizeEnvSecret(env.GITHUB_REPO) || 'love-os-ogg';
  const branch = normalizeEnvSecret(env.GITHUB_BRANCH) || 'main';
  const uploadSecret = normalizeEnvSecret(env.UPLOAD_SECRET) || null;

  return { token, owner, repo, branch, uploadSecret };
}

export function verifyUploadSecret(
  expectedSecret: string | null,
  providedHeader: string | string[] | undefined,
  authHeader: string | string[] | undefined,
): boolean {
  if (!expectedSecret) return true;

  let candidate = '';
  if (typeof providedHeader === 'string' && providedHeader.trim()) {
    candidate = providedHeader.trim();
  } else if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    candidate = authHeader.slice(7).trim();
  }

  if (!candidate) return false;

  const expectedHash = crypto.createHash('sha256').update(expectedSecret).digest();
  const candidateHash = crypto.createHash('sha256').update(candidate).digest();
  return crypto.timingSafeEqual(expectedHash, candidateHash);
}

export function parseStringArray(raw: unknown, fieldName: string): string[] {
  if (raw === undefined || raw === null || raw === '') {
    return [];
  }
  if (typeof raw !== 'string') {
    throw new ApiError(400, 'INVALID_PAYLOAD', `Field "${fieldName}" must be a JSON string.`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError(400, 'INVALID_JSON', `Field "${fieldName}" contains invalid JSON.`);
  }

  if (!Array.isArray(parsed)) {
    throw new ApiError(400, 'INVALID_PAYLOAD', `Field "${fieldName}" must be a JSON array.`);
  }

  return parsed.map((item) => (typeof item === 'string' ? item.trim() : String(item ?? '').trim()));
}

export function parseMetadataObject(raw: unknown): Partial<CombinedMetadata> | null {
  if (raw === undefined || raw === null || raw === '') {
    return null;
  }
  if (typeof raw !== 'string') {
    throw new ApiError(400, 'INVALID_PAYLOAD', 'Field "metadata" must be a JSON string.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError(400, 'INVALID_JSON', 'Field "metadata" contains invalid JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ApiError(400, 'INVALID_PAYLOAD', 'Field "metadata" must be a JSON object.');
  }

  return parsed as Partial<CombinedMetadata>;
}

export function parseSlotIndices(
  raw: unknown,
  fileCount: number,
  maxSlots: number,
  fieldName: string,
): number[] {
  if (raw === undefined || raw === null || raw === '') {
    return Array.from({ length: fileCount }, (_, idx) => idx).filter((idx) => idx < maxSlots);
  }
  if (typeof raw !== 'string') {
    throw new ApiError(400, 'INVALID_PAYLOAD', `Field "${fieldName}" must be a JSON string.`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError(400, 'INVALID_JSON', `Field "${fieldName}" contains invalid JSON.`);
  }

  if (!Array.isArray(parsed) || parsed.length !== fileCount) {
    throw new ApiError(
      400,
      'INVALID_SLOTS',
      `Field "${fieldName}" must be an array matching the number of uploaded files (${fileCount}).`,
    );
  }

  const seen = new Set<number>();
  return parsed.map((val) => {
    if (typeof val !== 'number' || !Number.isInteger(val) || val < 0 || val >= maxSlots) {
      throw new ApiError(
        400,
        'INVALID_SLOTS',
        `Each slot index in "${fieldName}" must be an integer between 0 and ${maxSlots - 1}.`,
      );
    }
    if (seen.has(val)) {
      throw new ApiError(400, 'DUPLICATE_SLOTS', `Duplicate slot index ${val} in "${fieldName}".`);
    }
    seen.add(val);
    return val;
  });
}

/**
 * Merges incoming structured metadata (or legacy song/stat arrays) with existing
 * metadata.json on GitHub so batched uploads and partial edits never wipe data.
 */
export function buildCombinedMetadata(
  existing: Partial<CombinedMetadata> | null,
  songTitles: string[],
  songArtists: string[],
  statsValues: string[],
  incomingFull?: Partial<CombinedMetadata> | null,
): CombinedMetadata {
  const existingSongs = Array.isArray(existing?.songs) ? existing.songs : [];
  const existingStats = Array.isArray(existing?.stats) ? existing.stats : [];

  const incomingSongs = Array.isArray(incomingFull?.songs) ? incomingFull.songs : null;
  const songs: SongMetadata[] = EXPECTED_SONG_NAMES.map((filename, idx) => {
    const prev = existingSongs[idx];
    const inc = incomingSongs?.[idx];
    const legacyTitle = songTitles[idx]?.trim();
    const legacyArtist = songArtists[idx]?.trim();

    return {
      title: inc !== undefined ? String(inc.title ?? '').trim() : (legacyTitle || prev?.title || ''),
      artist: inc !== undefined ? String(inc.artist ?? '').trim() : (legacyArtist || prev?.artist || ''),
      filename: inc?.filename?.trim() || prev?.filename || filename,
      ...(inc?.spotifyUrl !== undefined
        ? inc.spotifyUrl.trim() ? { spotifyUrl: inc.spotifyUrl.trim() } : {}
        : prev?.spotifyUrl ? { spotifyUrl: prev.spotifyUrl } : {}),
    };
  });

  let stats: StatMetadata[];
  if (Array.isArray(incomingFull?.stats) && incomingFull.stats.length > 0) {
    stats = incomingFull.stats.map((tile) => ({
      title: String(tile.title ?? '').trim() || 'Stat',
      subtitle: String(tile.subtitle ?? '').trim(),
      icon: String(tile.icon ?? '✨').trim() || '✨',
      type: tile.type ?? 'text',
      value: String(tile.value ?? '').trim(),
      ...(tile.type === 'progress' && typeof tile.max === 'number' ? { max: tile.max } : {}),
    }));
  } else {
    stats = STATS_TILES.map((tile, idx) => {
      const prev = existingStats[idx];
      const nextValue = statsValues[idx]?.trim();
      return {
        ...tile,
        value: nextValue || prev?.value || '',
      };
    });
  }

  const result: CombinedMetadata = { songs, stats };

  if (existing?.lockScreen || incomingFull?.lockScreen) {
    result.lockScreen = {
      ...(existing?.lockScreen ?? {}),
      ...(incomingFull?.lockScreen ?? {}),
    };
  }

  if (existing?.desktop || incomingFull?.desktop) {
    result.desktop = {
      ...(existing?.desktop ?? {}),
      ...(incomingFull?.desktop ?? {}),
    };
  }

  if (existing?.loveWrapped || incomingFull?.loveWrapped) {
    result.loveWrapped = {
      ...(existing?.loveWrapped ?? {}),
      ...(incomingFull?.loveWrapped ?? {}),
    };
  }

  if (existing?.quiz || incomingFull?.quiz) {
    const questions = incomingFull?.quiz?.questions ?? existing?.quiz?.questions;
    result.quiz = {
      title: incomingFull?.quiz?.title ?? existing?.quiz?.title ?? 'Love Quiz',
      ...(Array.isArray(questions)
        ? {
            questions: questions.map((q) => {
              const options = Array.isArray(q.options) ? q.options.map((o) => String(o)) : [];
              const safeCorrect =
                typeof q.correct === 'number' && q.correct >= 0 && q.correct < options.length
                  ? q.correct
                  : 0;
              return {
                question: String(q.question ?? ''),
                options,
                correct: safeCorrect,
                emoji: String(q.emoji ?? '💕') || '💕',
              };
            }),
          }
        : {}),
    };
  }

  if (existing?.terminal || incomingFull?.terminal) {
    result.terminal = {
      title: incomingFull?.terminal?.title ?? existing?.terminal?.title,
      welcomeLines: incomingFull?.terminal?.welcomeLines ?? existing?.terminal?.welcomeLines,
      statsLines: {
        ...(existing?.terminal?.statsLines ?? {}),
        ...(incomingFull?.terminal?.statsLines ?? {}),
      },
      lists: {
        ...(existing?.terminal?.lists ?? {}),
        ...(incomingFull?.terminal?.lists ?? {}),
      },
      customCommands:
        incomingFull?.terminal?.customCommands ?? existing?.terminal?.customCommands ?? [],
    };
  }

  return result;
}

export function mapGitHubError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  const errObj = error as { status?: number; message?: string; response?: { status?: number } };
  const status = errObj?.status ?? errObj?.response?.status;
  const rawMessage = errObj?.message || (error instanceof Error ? error.message : String(error));

  if (status === 401 || /bad credentials/i.test(rawMessage)) {
    return new ApiError(
      401,
      'GITHUB_BAD_CREDENTIALS',
      'GitHub authentication failed (Bad credentials). Verify that GITHUB_PAT is set, not expired, and has no extra quotes or whitespace.',
    );
  }

  if (status === 403) {
    if (/rate limit/i.test(rawMessage)) {
      return new ApiError(429, 'GITHUB_RATE_LIMIT', 'GitHub API rate limit exceeded. Please try again later.');
    }
    return new ApiError(
      403,
      'GITHUB_FORBIDDEN',
      'GitHub rejected the request (403 Forbidden). Ensure GITHUB_PAT has "repo" scope (classic) or "Contents: Read and write" permission (fine-grained) for the target repository.',
    );
  }

  if (status === 404) {
    return new ApiError(
      404,
      'GITHUB_NOT_FOUND',
      'Target GitHub repository or branch was not found. Check GITHUB_OWNER, GITHUB_REPO, and GITHUB_BRANCH.',
    );
  }

  if (status === 409 || status === 422) {
    return new ApiError(
      409,
      'GITHUB_CONFLICT',
      `GitHub rejected the commit (${status}): ${rawMessage}`,
    );
  }

  return new ApiError(502, 'GITHUB_API_ERROR', `GitHub API error: ${rawMessage}`);
}
