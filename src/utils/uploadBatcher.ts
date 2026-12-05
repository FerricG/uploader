export const SAFE_BATCH_BYTES = 3.5 * 1024 * 1024; // Headroom under Vercel's 4.5 MB serverless body limit

export interface UploadBatch {
  images: { slot: number; file: File }[];
  songs: { slot: number; file: File }[];
  includeMetadata: boolean;
  totalBytes: number;
}

/**
 * Splits selected image and song slots into batches that fit comfortably
 * under Vercel's 4.5 MB serverless request body limit.
 */
export function planUploadBatches(
  imageSlots: (File | null)[],
  songSlots: (File | null)[],
  hasMetadataChanges: boolean,
  maxBatchBytes: number = SAFE_BATCH_BYTES,
): UploadBatch[] {
  type Item =
    | { kind: 'image'; slot: number; file: File }
    | { kind: 'song'; slot: number; file: File };

  const items: Item[] = [];
  imageSlots.forEach((file, slot) => {
    if (file) items.push({ kind: 'image', slot, file });
  });
  songSlots.forEach((file, slot) => {
    if (file) items.push({ kind: 'song', slot, file });
  });

  if (items.length === 0) {
    if (!hasMetadataChanges) return [];
    return [{ images: [], songs: [], includeMetadata: true, totalBytes: 0 }];
  }

  const batches: UploadBatch[] = [];
  let current: UploadBatch = {
    images: [],
    songs: [],
    includeMetadata: false,
    totalBytes: 0,
  };

  for (const item of items) {
    const fileSize = item.file.size;
    const hasItems = current.images.length > 0 || current.songs.length > 0;

    if (hasItems && current.totalBytes + fileSize > maxBatchBytes) {
      batches.push(current);
      current = { images: [], songs: [], includeMetadata: false, totalBytes: 0 };
    }

    if (item.kind === 'image') {
      current.images.push({ slot: item.slot, file: item.file });
    } else {
      current.songs.push({ slot: item.slot, file: item.file });
    }
    current.totalBytes += fileSize;
  }

  if (current.images.length > 0 || current.songs.length > 0) {
    batches.push(current);
  }

  // Attach metadata to the final batch so all files and metadata are updated together.
  if (hasMetadataChanges && batches.length > 0) {
    batches[batches.length - 1].includeMetadata = true;
  }

  return batches;
}

/**
 * Compresses an oversized image in the browser so a single image file
 * fits within Vercel's serverless payload limit.
 */
export async function compressImageIfNeeded(
  file: File,
  maxBytes: number = SAFE_BATCH_BYTES,
): Promise<File> {
  if (file.size <= maxBytes || !file.type.startsWith('image/')) {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  try {
    const maxDimension = 2400;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, width, height);

    for (const quality of [0.88, 0.78, 0.65, 0.5]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', quality),
      );
      if (blob && blob.size <= maxBytes) {
        const baseName = file.name.replace(/\.[^.]+$/, '');
        return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
      }
    }

    const fallbackBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.45),
    );
    if (fallbackBlob && fallbackBlob.size < file.size) {
      const baseName = file.name.replace(/\.[^.]+$/, '');
      return new File([fallbackBlob], `${baseName}.jpg`, { type: 'image/jpeg' });
    }
    return file;
  } finally {
    bitmap.close();
  }
}
