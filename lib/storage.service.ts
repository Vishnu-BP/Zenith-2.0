/**
 * ZENITH - Storage Service
 * Supabase storage usage tracking
 * Simplified for single-user (no auth token needed)
 */

import { supabase } from './supabase';

export interface StorageUsage {
  totalBytes: number;
  totalMB: number;
  limitMB: number;
  percentage: number;
  buckets: BucketUsage[];
}

export interface BucketUsage {
  name: string;
  bytes: number;
  fileCount: number;
}

// Storage limit (500 MB)
const DEFAULT_STORAGE_LIMIT_MB = 500;

/**
 * Get total storage usage across all buckets
 */
export async function getStorageUsage(
  storageLimitMB: number = DEFAULT_STORAGE_LIMIT_MB
): Promise<StorageUsage> {
  const buckets: BucketUsage[] = [];
  let totalBytes = 0;

  try {
    // List all buckets
    const { data: bucketList, error: bucketsError } = await supabase.storage.listBuckets();

    if (bucketsError) {
      console.error('Error listing buckets:', bucketsError);
      // Return empty usage if we can't list buckets
      return {
        totalBytes: 0,
        totalMB: 0,
        limitMB: storageLimitMB,
        percentage: 0,
        buckets: [],
      };
    }

    // For each bucket, list all files and sum their sizes
    for (const bucket of bucketList || []) {
      const bucketUsage = await getBucketUsage(bucket.name);
      buckets.push(bucketUsage);
      totalBytes += bucketUsage.bytes;
    }

    const totalMB = totalBytes / (1024 * 1024);
    const percentage = Math.min((totalMB / storageLimitMB) * 100, 100);

    return {
      totalBytes,
      totalMB: Math.round(totalMB * 100) / 100, // Round to 2 decimal places
      limitMB: storageLimitMB,
      percentage: Math.round(percentage * 10) / 10, // Round to 1 decimal place
      buckets,
    };
  } catch (error) {
    console.error('Error getting storage usage:', error);
    return {
      totalBytes: 0,
      totalMB: 0,
      limitMB: storageLimitMB,
      percentage: 0,
      buckets: [],
    };
  }
}

/**
 * Get usage for a single bucket
 */
async function getBucketUsage(bucketName: string): Promise<BucketUsage> {
  let totalBytes = 0;
  let fileCount = 0;

  try {
    // List all files in the bucket (recursively)
    const files = await listAllFiles(bucketName, '');

    for (const file of files) {
      if (file.metadata?.size) {
        totalBytes += file.metadata.size;
        fileCount++;
      }
    }
  } catch (error) {
    console.error(`Error getting usage for bucket ${bucketName}:`, error);
  }

  return {
    name: bucketName,
    bytes: totalBytes,
    fileCount,
  };
}

/**
 * Recursively list all files in a bucket
 */
async function listAllFiles(
  bucketName: string,
  path: string
): Promise<Array<{ name: string; metadata?: { size?: number } }>> {
  const allFiles: Array<{ name: string; metadata?: { size?: number } }> = [];

  try {
    const { data: items, error } = await supabase.storage
      .from(bucketName)
      .list(path, {
        limit: 1000,
        sortBy: { column: 'name', order: 'asc' },
      });

    if (error) {
      console.error(`Error listing files in ${bucketName}/${path}:`, error);
      return allFiles;
    }

    for (const item of items || []) {
      if (item.id === null) {
        // This is a folder, recurse into it
        const subPath = path ? `${path}/${item.name}` : item.name;
        const subFiles = await listAllFiles(bucketName, subPath);
        allFiles.push(...subFiles);
      } else {
        // This is a file
        allFiles.push(item);
      }
    }
  } catch (error) {
    console.error(`Error in listAllFiles for ${bucketName}/${path}:`, error);
  }

  return allFiles;
}

/**
 * Format bytes to human readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
