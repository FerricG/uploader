import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ApiError,
  EXPECTED_SONG_NAMES,
  STATS_TILES,
  buildCombinedMetadata,
  getGitHubConfig,
  mapGitHubError,
  normalizeEnvSecret,
  parseMetadataObject,
  parseSlotIndices,
  parseStringArray,
  verifyUploadSecret,
} from './uploadHelpers.ts';

test('normalizeEnvSecret trims whitespace and surrounding quotes', () => {
  assert.equal(normalizeEnvSecret(undefined), '');
  assert.equal(normalizeEnvSecret('  "ghp_abc123"  '), 'ghp_abc123');
  assert.equal(normalizeEnvSecret("  'ghp_xyz'  "), 'ghp_xyz');
});

test('getGitHubConfig defaults to FerricG/love-os-ogg and normalizes PAT', () => {
  const cfg = getGitHubConfig({ GITHUB_PAT: ' "ghp_test" ' });
  assert.equal(cfg.token, 'ghp_test');
  assert.equal(cfg.owner, 'FerricG');
  assert.equal(cfg.repo, 'love-os-ogg');
  assert.equal(cfg.branch, 'main');
  assert.equal(cfg.uploadSecret, null);
});

test('verifyUploadSecret allows when no secret configured and validates when configured', () => {
  assert.equal(verifyUploadSecret(null, undefined, undefined), true);
  assert.equal(verifyUploadSecret('my-secret', undefined, undefined), false);
  assert.equal(verifyUploadSecret('my-secret', 'wrong', undefined), false);
  assert.equal(verifyUploadSecret('my-secret', 'my-secret', undefined), true);
  assert.equal(verifyUploadSecret('my-secret', undefined, 'Bearer my-secret'), true);
});

test('parseStringArray validates JSON arrays and rejects invalid input', () => {
  assert.deepEqual(parseStringArray(undefined, 'songTitles'), []);
  assert.deepEqual(parseStringArray('["  Hello ", 123]', 'songTitles'), ['Hello', '123']);
  assert.throws(() => parseStringArray('{bad', 'songTitles'), ApiError);
  assert.throws(() => parseStringArray('{"a":1}', 'songTitles'), ApiError);
});

test('parseMetadataObject validates JSON objects and rejects arrays/invalid JSON', () => {
  assert.equal(parseMetadataObject(undefined), null);
  assert.deepEqual(parseMetadataObject('{"lockScreen":{"unlockWord":"forever"}}'), {
    lockScreen: { unlockWord: 'forever' },
  });
  assert.throws(() => parseMetadataObject('[1,2]'), ApiError);
  assert.throws(() => parseMetadataObject('{bad'), ApiError);
});

test('parseSlotIndices defaults sequentially and validates explicit slot arrays', () => {
  assert.deepEqual(parseSlotIndices(undefined, 3, 7, 'imageSlots'), [0, 1, 2]);
  assert.deepEqual(parseSlotIndices('[2, 5]', 2, 7, 'imageSlots'), [2, 5]);
  assert.throws(() => parseSlotIndices('[2, 2]', 2, 7, 'imageSlots'), ApiError);
  assert.throws(() => parseSlotIndices('[9]', 1, 7, 'imageSlots'), ApiError);
  assert.throws(() => parseSlotIndices('[0]', 2, 7, 'imageSlots'), ApiError);
});

test('buildCombinedMetadata handles legacy partial updates across all 18 stats tiles and 6 songs', () => {
  const existing = {
    songs: [{ title: 'Old Title', artist: 'Old Artist', filename: 'song1.mp3' }],
    stats: [{ ...STATS_TILES[0], value: '500' }],
    lockScreen: { unlockWord: 'open' },
  };

  const result = buildCombinedMetadata(
    existing,
    ['', 'New Song 2'],
    ['New Artist 1', ''],
    ['', '2024-01-01'],
  );

  assert.equal(result.songs.length, EXPECTED_SONG_NAMES.length);
  assert.equal(result.songs[0].title, 'Old Title');
  assert.equal(result.songs[0].artist, 'New Artist 1');
  assert.equal(result.songs[1].title, 'New Song 2');
  assert.equal(result.songs[1].filename, 'song2.mp3');

  assert.equal(result.stats.length, STATS_TILES.length);
  assert.equal(STATS_TILES.length, 18);
  assert.equal(result.stats[0].value, '500');
  assert.equal(result.stats[1].value, '2024-01-01');
  assert.equal(result.lockScreen?.unlockWord, 'open');
});

test('buildCombinedMetadata merges full CMS payload (lockScreen, quiz, terminal, wrapped)', () => {
  const result = buildCombinedMetadata(null, [], [], [], {
    lockScreen: { unlockWord: 'always', title: 'Our OS' },
    quiz: {
      title: 'Couple Quiz',
      questions: [{ question: 'First trip?', options: ['Goa', 'Manali'], correct: 1, emoji: '🏔️' }],
    },
    terminal: {
      customCommands: [{ command: 'vow', description: 'Read our vow', output: ['Forever yours'] }],
    },
  });

  assert.equal(result.lockScreen?.unlockWord, 'always');
  assert.equal(result.quiz?.title, 'Couple Quiz');
  assert.equal(result.quiz?.questions?.[0].correct, 1);
  assert.equal(result.terminal?.customCommands?.[0].command, 'vow');
});

test('mapGitHubError maps 401 Bad credentials to actionable ApiError', () => {
  const mapped = mapGitHubError({ status: 401, message: 'Bad credentials - https://docs.github.com/rest' });
  assert.equal(mapped.statusCode, 401);
  assert.equal(mapped.code, 'GITHUB_BAD_CREDENTIALS');
  assert.match(mapped.message, /GITHUB_PAT/);
});
