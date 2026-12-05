import 'dotenv/config';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import multer from 'multer';
import { Octokit } from 'octokit';
import {
  ApiError,
  EXPECTED_IMAGE_NAMES,
  EXPECTED_SONG_NAMES,
  METADATA_PATH,
  buildCombinedMetadata,
  getGitHubConfig,
  mapGitHubError,
  parseMetadataObject,
  parseSlotIndices,
  parseStringArray,
  verifyUploadSecret,
  type CombinedMetadata,
} from './_lib/uploadHelpers.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_FILES_TOTAL = EXPECTED_IMAGE_NAMES.length + EXPECTED_SONG_NAMES.length;

const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;
const ALLOWED_AUDIO_EXT = /\.(mp3|wav|ogg|m4a|aac|flac)$/i;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_FILES_TOTAL,
  },
  fileFilter: (_req, file, cb) => {
    if (file.fieldname === 'images') {
      const ok = file.mimetype.startsWith('image/') || ALLOWED_IMAGE_EXT.test(file.originalname);
      if (!ok) {
        cb(new ApiError(400, 'INVALID_FILE_TYPE', `Unsupported image file: ${file.originalname}`));
        return;
      }
      cb(null, true);
      return;
    }

    if (file.fieldname === 'songs') {
      const ok = file.mimetype.startsWith('audio/') || ALLOWED_AUDIO_EXT.test(file.originalname);
      if (!ok) {
        cb(new ApiError(400, 'INVALID_FILE_TYPE', `Unsupported audio file: ${file.originalname}`));
        return;
      }
      cb(null, true);
      return;
    }

    cb(new ApiError(400, 'UNEXPECTED_FIELD', `Unexpected upload field: ${file.fieldname}`));
  },
});

type MultipartFiles = {
  images?: Express.Multer.File[];
  songs?: Express.Multer.File[];
};

function runMultipartUpload(req: VercelRequest, res: VercelResponse): Promise<void> {
  const middleware = upload.fields([
    { name: 'images', maxCount: EXPECTED_IMAGE_NAMES.length },
    { name: 'songs', maxCount: EXPECTED_SONG_NAMES.length },
  ]);

  return new Promise((resolve, reject) => {
    middleware(req as never, res as never, (err: unknown) => {
      if (!err) {
        resolve();
        return;
      }
      if (err instanceof multer.MulterError) {
        reject(new ApiError(400, 'UPLOAD_PARSE_ERROR', err.message));
        return;
      }
      reject(err);
    });
  });
}

async function fetchExistingMetadata(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch: string,
): Promise<Partial<CombinedMetadata> | null> {
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: METADATA_PATH,
      ref: branch,
    });

    if (!Array.isArray(data) && 'content' in data && typeof data.content === 'string') {
      const decoded = Buffer.from(data.content, 'base64').toString('utf8');
      return JSON.parse(decoded) as Partial<CombinedMetadata>;
    }
    return null;
  } catch (error) {
    const status = (error as { status?: number })?.status;
    if (status === 404) {
      return null;
    }
    throw mapGitHubError(error);
  }
}

interface PendingFile {
  path: string;
  contentBase64: string;
}

async function commitFilesAtomically(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch: string,
  files: PendingFile[],
  message: string,
): Promise<{ commitSha: string; commitUrl: string }> {
  try {
    const { data: refData } = await octokit.rest.git.getRef({
      owner,
      repo,
      ref: `heads/${branch}`,
    });
    const latestCommitSha = refData.object.sha;

    const { data: commitData } = await octokit.rest.git.getCommit({
      owner,
      repo,
      commit_sha: latestCommitSha,
    });
    const baseTreeSha = commitData.tree.sha;

    const treeItems = await Promise.all(
      files.map(async (file) => {
        const { data: blob } = await octokit.rest.git.createBlob({
          owner,
          repo,
          content: file.contentBase64,
          encoding: 'base64',
        });
        return {
          path: file.path,
          mode: '100644' as const,
          type: 'blob' as const,
          sha: blob.sha,
        };
      }),
    );

    const { data: newTree } = await octokit.rest.git.createTree({
      owner,
      repo,
      base_tree: baseTreeSha,
      tree: treeItems,
    });

    const { data: newCommit } = await octokit.rest.git.createCommit({
      owner,
      repo,
      message,
      tree: newTree.sha,
      parents: [latestCommitSha],
    });

    await octokit.rest.git.updateRef({
      owner,
      repo,
      ref: `heads/${branch}`,
      sha: newCommit.sha,
    });

    return {
      commitSha: newCommit.sha,
      commitUrl: newCommit.html_url,
    };
  } catch (error) {
    throw mapGitHubError(error);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const ghConfig = getGitHubConfig();

  if (req.method === 'GET') {
    const includeMetadata = req.query?.includeMetadata === '1';
    let metadata: Partial<CombinedMetadata> | null = null;
    let metadataError: string | undefined;

    if (includeMetadata) {
      if (!verifyUploadSecret(ghConfig.uploadSecret, req.headers['x-upload-secret'], req.headers.authorization)) {
        res.status(401).json({ error: 'Invalid or missing upload secret.', code: 'UNAUTHORIZED' });
        return;
      }

      if (!ghConfig.token) {
        res.status(503).json({ error: 'GITHUB_PAT is not configured.', code: 'GITHUB_PAT_MISSING' });
        return;
      }

      try {
        const octokit = new Octokit({ auth: ghConfig.token });
        metadata = await fetchExistingMetadata(octokit, ghConfig.owner, ghConfig.repo, ghConfig.branch);
      } catch (err) {
        const apiError = err instanceof ApiError ? err : mapGitHubError(err);
        res.status(apiError.statusCode).json({ error: apiError.message, code: apiError.code });
        return;
      }
    }

    res.status(200).json({
      ok: true,
      githubConfigured: Boolean(ghConfig.token),
      requiresSecret: Boolean(ghConfig.uploadSecret),
      target: {
        owner: ghConfig.owner,
        repo: ghConfig.repo,
        branch: ghConfig.branch,
      },
      limits: {
        maxImages: EXPECTED_IMAGE_NAMES.length,
        maxSongs: EXPECTED_SONG_NAMES.length,
      },
      ...(includeMetadata ? { metadata, metadataError } : {}),
    });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Method Not Allowed', code: 'METHOD_NOT_ALLOWED' });
    return;
  }

  try {
    if (!verifyUploadSecret(ghConfig.uploadSecret, req.headers['x-upload-secret'], req.headers.authorization)) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Invalid or missing upload secret.');
    }

    if (!ghConfig.token) {
      throw new ApiError(
        503,
        'GITHUB_PAT_MISSING',
        'Server configuration error: GITHUB_PAT is not configured. Add a valid GitHub Personal Access Token to your environment variables.',
      );
    }

    await runMultipartUpload(req, res);

    const files = ((req as unknown as { files?: MultipartFiles }).files ?? {}) as MultipartFiles;
    const images = files.images ?? [];
    const songs = files.songs ?? [];

    const body = (req.body ?? {}) as Record<string, unknown>;
    const songTitles = parseStringArray(body.songTitles, 'songTitles');
    const songArtists = parseStringArray(body.songArtists, 'songArtists');
    const statsValues = parseStringArray(body.statsValues, 'statsValues');
    const incomingMetadata = parseMetadataObject(body.metadata);

    const imageSlots = parseSlotIndices(
      body.imageSlots,
      images.length,
      EXPECTED_IMAGE_NAMES.length,
      'imageSlots',
    );
    const songSlots = parseSlotIndices(
      body.songSlots,
      songs.length,
      EXPECTED_SONG_NAMES.length,
      'songSlots',
    );

    const hasLegacyMetadataChanges =
      songTitles.some((v) => v.length > 0) ||
      songArtists.some((v) => v.length > 0) ||
      statsValues.some((v) => v.length > 0);

    if (images.length === 0 && songs.length === 0 && !hasLegacyMetadataChanges && !incomingMetadata) {
      throw new ApiError(
        400,
        'EMPTY_UPLOAD',
        'Please select at least one image, song, or content change to upload.',
      );
    }

    const octokit = new Octokit({ auth: ghConfig.token });

    const existingMetadata = await fetchExistingMetadata(
      octokit,
      ghConfig.owner,
      ghConfig.repo,
      ghConfig.branch,
    );

    const combinedMetadata = buildCombinedMetadata(
      existingMetadata,
      songTitles,
      songArtists,
      statsValues,
      incomingMetadata,
    );

    const pendingFiles: PendingFile[] = [];

    if (hasLegacyMetadataChanges || incomingMetadata !== null || !existingMetadata) {
      pendingFiles.push({
        path: METADATA_PATH,
        contentBase64: Buffer.from(JSON.stringify(combinedMetadata, null, 2), 'utf8').toString('base64'),
      });
    }

    images.forEach((file, idx) => {
      const slot = imageSlots[idx];
      pendingFiles.push({
        path: `public/files/database/images/${EXPECTED_IMAGE_NAMES[slot]}`,
        contentBase64: file.buffer.toString('base64'),
      });
    });

    songs.forEach((file, idx) => {
      const slot = songSlots[idx];
      pendingFiles.push({
        path: `public/files/database/songs/${EXPECTED_SONG_NAMES[slot]}`,
        contentBase64: file.buffer.toString('base64'),
      });
    });

    const commitSummaryParts: string[] = [];
    if (images.length > 0) commitSummaryParts.push(`${images.length} image(s)`);
    if (songs.length > 0) commitSummaryParts.push(`${songs.length} song(s)`);
    if (hasLegacyMetadataChanges || incomingMetadata !== null) commitSummaryParts.push('site content');

    const commitMessage = `Update ${commitSummaryParts.join(', ')} via uploader`;
    const { commitSha, commitUrl } = await commitFilesAtomically(
      octokit,
      ghConfig.owner,
      ghConfig.repo,
      ghConfig.branch,
      pendingFiles,
      commitMessage,
    );

    res.status(200).json({
      message: 'Files and site content uploaded to GitHub successfully.',
      commitSha,
      commitUrl,
      filesCommitted: pendingFiles.map((f) => f.path),
    });
  } catch (error) {
    const apiError = error instanceof ApiError ? error : mapGitHubError(error);
    console.error(`[upload] ${apiError.code} (${apiError.statusCode}): ${apiError.message}`);
    res.status(apiError.statusCode).json({
      error: apiError.message,
      code: apiError.code,
    });
  }
}
