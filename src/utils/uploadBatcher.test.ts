import test from 'node:test';
import assert from 'node:assert/strict';
import { planUploadBatches } from './uploadBatcher.ts';

function fakeFile(name: string, sizeBytes: number): File {
  return { name, size: sizeBytes, type: 'application/octet-stream' } as unknown as File;
}

test('planUploadBatches returns empty when no files and no metadata', () => {
  assert.deepEqual(planUploadBatches([null, null], [null], false), []);
});

test('planUploadBatches creates metadata-only batch when no files selected', () => {
  const batches = planUploadBatches([null], [null], true);
  assert.equal(batches.length, 1);
  assert.equal(batches[0].includeMetadata, true);
  assert.equal(batches[0].images.length, 0);
  assert.equal(batches[0].songs.length, 0);
});

test('planUploadBatches splits files across batches under maxBatchBytes and attaches metadata to final batch', () => {
  const mb = 1024 * 1024;
  const images = [fakeFile('a.jpg', 2 * mb), null, fakeFile('b.jpg', 2 * mb)];
  const songs = [fakeFile('s1.mp3', 1.2 * mb), fakeFile('s2.mp3', 2.5 * mb)];

  const batches = planUploadBatches(images, songs, true, 3.5 * mb);
  assert.equal(batches.length, 3);

  assert.deepEqual(
    batches[0].images.map((i) => i.slot),
    [0],
  );
  assert.equal(batches[0].includeMetadata, false);

  assert.deepEqual(
    batches[1].images.map((i) => i.slot),
    [2],
  );
  assert.deepEqual(
    batches[1].songs.map((s) => s.slot),
    [0],
  );
  assert.equal(batches[1].includeMetadata, false);

  assert.deepEqual(
    batches[2].songs.map((s) => s.slot),
    [1],
  );
  assert.equal(batches[2].includeMetadata, true);
});
