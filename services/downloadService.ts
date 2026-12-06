import * as FileSystem from 'expo-file-system';
import { Surah, Reciter, formatSurahNumber } from '../constants/mockData';

export interface DownloadedEntry {
  key: string; // `${reciterId}_${surahNumber}`
  surahNumber: number;
  reciterId: string;
  sizeBytes: number;
}

class DownloadService {
  private baseDir = `${FileSystem.documentDirectory}audio/`;
  private activeDownloads: Record<string, FileSystem.DownloadResumable> = {};

  async init() {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.baseDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.baseDir, { intermediates: true });
      }
    } catch (e) {
      console.warn('Failed to initialize audio directory:', e);
    }
  }

  getItemKey(surahNumber: number, reciterId: string): string {
    return `${reciterId}_${surahNumber}`;
  }

  private getFilePath(surahNumber: number, reciterId: string): string {
    const formatted = formatSurahNumber(surahNumber);
    return `${this.baseDir}${reciterId}_${formatted}.mp3`;
  }

  async isSurahDownloaded(surahNumber: number, reciterId: string): Promise<boolean> {
    try {
      const path = this.getFilePath(surahNumber, reciterId);
      const info = await FileSystem.getInfoAsync(path);
      return info.exists && (info.size || 0) > 1000;
    } catch {
      return false;
    }
  }

  async getLocalAudioUri(surahNumber: number, reciterId: string): Promise<string | null> {
    try {
      const path = this.getFilePath(surahNumber, reciterId);
      const info = await FileSystem.getInfoAsync(path);
      if (info.exists && (info.size || 0) > 1000) {
        return path;
      }
      return null;
    } catch {
      return null;
    }
  }

  async downloadSurah(
    surah: Surah,
    reciter: Reciter,
    onProgress?: (fraction: number) => void
  ): Promise<string> {
    await this.init();
    const destination = this.getFilePath(surah.number, reciter.id);
    const key = this.getItemKey(surah.number, reciter.id);

    const formattedNum = formatSurahNumber(surah.number);
    const remoteUrl = `${reciter.server_url}/${formattedNum}.mp3`;

    const downloadResumable = FileSystem.createDownloadResumable(
      remoteUrl,
      destination,
      {},
      (downloadProgress) => {
        const expected = downloadProgress.totalBytesExpectedToWrite;
        const written = downloadProgress.totalBytesWritten;
        const fraction = expected > 0 ? written / expected : 0;
        if (onProgress && !isNaN(fraction)) {
          onProgress(Math.min(1.0, Math.max(0.01, fraction)));
        }
      }
    );

    this.activeDownloads[key] = downloadResumable;

    try {
      const result = await downloadResumable.downloadAsync();
      delete this.activeDownloads[key];
      if (result && result.uri && result.status >= 200 && result.status < 300) {
        return result.uri;
      }
      await FileSystem.deleteAsync(destination, { idempotent: true }).catch(() => {});
      throw new Error(`Download failed with status ${result?.status}`);
    } catch (e) {
      delete this.activeDownloads[key];
      await FileSystem.deleteAsync(destination, { idempotent: true }).catch(() => {});
      throw e;
    }
  }

  async deleteSurah(surahNumber: number, reciterId: string): Promise<void> {
    try {
      const path = this.getFilePath(surahNumber, reciterId);
      const info = await FileSystem.getInfoAsync(path);
      if (info.exists) {
        await FileSystem.deleteAsync(path, { idempotent: true });
      }
    } catch (e) {
      console.warn('Failed to delete downloaded audio:', e);
    }
  }

  async getDownloadedItems(): Promise<{ items: DownloadedEntry[]; totalMB: number }> {
    try {
      await this.init();
      const files = await FileSystem.readDirectoryAsync(this.baseDir);
      const items: DownloadedEntry[] = [];
      let totalBytes = 0;

      for (const file of files) {
        if (!file.endsWith('.mp3')) continue;
        const info = await FileSystem.getInfoAsync(`${this.baseDir}${file}`);
        if (!info.exists || (info.size || 0) <= 1000) continue;

        const base = file.slice(0, -4); // strip .mp3
        const lastUnderscore = base.lastIndexOf('_');
        if (lastUnderscore <= 0) continue;

        const reciterId = base.slice(0, lastUnderscore);
        const surahNumber = parseInt(base.slice(lastUnderscore + 1), 10);
        if (isNaN(surahNumber)) continue;

        const sizeBytes = info.size || 0;
        totalBytes += sizeBytes;
        items.push({
          key: this.getItemKey(surahNumber, reciterId),
          surahNumber,
          reciterId,
          sizeBytes,
        });
      }

      const totalMB = Math.round((totalBytes / (1024 * 1024)) * 10) / 10;
      return { items, totalMB };
    } catch {
      return { items: [], totalMB: 0 };
    }
  }
}

export const downloadService = new DownloadService();
