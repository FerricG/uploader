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
  parseSlotIndices,
  parseStringArray,
  verifyUploadSecret,
} from './uploadHelpers.ts';

test('normalizeEnvSecret trims whitespace and surrounding quotes', () => {
  assert.equal(normalizeEnvSecret(undefined), '');
  assert.equal(normalizeEnvSecret('  "ghp_abc123"  '), 'ghp_abc123');
  assert.equal(normalizeEnvSecret("  'ghp_xyz'  "), 'ghp_xyz');
});

test('getGitHubConfig applies defaults and normalizes PAT', () => {
  const cfg = getGitHubConfig({ GITHUB_PAT: ' "ghp_test" ' });
  assert.equal(cfg.token, 'ghp_test');
  assert.equal(cfg.owner, '10Unknownboy');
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

test('parseSlotIndices defaults sequentially and validates explicit slot arrays', () => {
  assert.deepEqual(parseSlotIndices(undefined, 3, 7, 'imageSlots'), [0, 1, 2]);
  assert.deepEqual(parseSlotIndices('[2, 5]', 2, 7, 'imageSlots'), [2, 5]);
  assert.throws(() => parseSlotIndices('[2, 2]', 2, 7, 'imageSlots'), ApiError);
  assert.throws(() => parseSlotIndices('[9]', 1, 7, 'imageSlots'), ApiError);
  assert.throws(() => parseSlotIndices('[0]', 2, 7, 'imageSlots'), ApiError);
});

test('buildCombinedMetadata produces 6 songs and preserves existing values for blank inputs', () => {
  const existing = {
    songs: [
      { title: 'Old Title', artist: 'Old Artist', filename: 'song1.mp3' },
    ],
    stats: [
      { ...STATS_TILES[0], value: '500' },
    ],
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
  assert.equal(result.stats[0].value, '500');
  assert.equal(result.stats[1].value, '2024-01-01');
  assert.equal(result.stats[2].value, '');
});

test('mapGitHubError maps 401 Bad credentials to actionable ApiError', () => {
  const mapped = mapGitHubError({ status: 401, message: 'Bad credentials - https://docs.github.com/rest' });
  assert.equal(mapped.statusCode, 401);
  assert.equal(mapped.code, 'GITHUB_BAD_CREDENTIALS');
  assert.match(mapped.message, /GITHUB_PAT/);
});
