import { NativeModules, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system';
import { UPDATE_CONFIG } from '../constants/updateConfig';

interface NativeInstallerInterface {
  getAppVersion(): Promise<{
    versionName: string;
    versionCode: number;
    applicationId: string;
  }>;
  canRequestPackageInstalls(): Promise<boolean>;
  openInstallPermissionSettings(): Promise<boolean>;
  installApk(filePath: string): Promise<boolean>;
}

const NativeInstaller: NativeInstallerInterface | undefined =
  NativeModules.NoonApkInstaller;

export interface ReleaseInfo {
  versionName: string;
  versionCode?: number;
  apkUrl: string;
  sizeBytes?: number;
  releaseNotes: string;
  publishedAt?: string;
  htmlUrl?: string;
  mandatory?: boolean;
  source: 'github' | 'manifest';
}

export interface UpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  currentVersionCode: number;
  latestRelease: ReleaseInfo | null;
  error?: string;
}

const UPDATES_DIR = `${FileSystem.cacheDirectory}updates/`;
let activeApkDownload: FileSystem.DownloadResumable | null = null;

export function normalizeGithubRepo(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/github\.com\/([^/\s]+\/[^/\s?#]+)/i);
  const raw = match ? match[1] : trimmed;
  return raw.replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
}

export function compareSemver(a: string, b: string): number {
  const clean = (v: string) =>
    v
      .trim()
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((n) => parseInt(n, 10) || 0);

  const pa = clean(a);
  const pb = clean(b);
  const len = Math.max(pa.length, pb.length, 3);

  for (let i = 0; i < len; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

export const updateService = {
  async getCurrentAppVersion(): Promise<{
    versionName: string;
    versionCode: number;
  }> {
    if (Platform.OS === 'android' && NativeInstaller?.getAppVersion) {
      try {
        const info = await NativeInstaller.getAppVersion();
        return {
          versionName: info.versionName || UPDATE_CONFIG.FALLBACK_VERSION_NAME,
          versionCode: info.versionCode || UPDATE_CONFIG.FALLBACK_VERSION_CODE,
        };
      } catch {
        // Fallback cleanly to expo-constants
      }
    }
    return {
      versionName:
        Constants.expoConfig?.version || UPDATE_CONFIG.FALLBACK_VERSION_NAME,
      versionCode: UPDATE_CONFIG.FALLBACK_VERSION_CODE,
    };
  },

  async canInstallPackages(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    if (!NativeInstaller?.canRequestPackageInstalls) return true;
    try {
      return await NativeInstaller.canRequestPackageInstalls();
    } catch {
      return true;
    }
  },

  async openInstallPermissionSettings(): Promise<void> {
    if (Platform.OS !== 'android' || !NativeInstaller?.openInstallPermissionSettings) {
      return;
    }
    await NativeInstaller.openInstallPermissionSettings();
  },

  async installDownloadedApk(fileUri: string): Promise<void> {
    if (Platform.OS !== 'android') {
      throw new Error('التثبيت المباشر متاح لأجهزة أندرويد فقط');
    }
    if (!NativeInstaller?.installApk) {
      throw new Error('وحدة التثبيت الأصلية غير متاحة');
    }
    await NativeInstaller.installApk(fileUri);
  },

  async checkGithubRelease(
    repoInput: string,
    currentVersion: string
  ): Promise<ReleaseInfo | null> {
    const repo = normalizeGithubRepo(repoInput);
    if (!repo || !repo.includes('/')) return null;

    const res = await fetch(
      `https://api.github.com/repos/${repo}/releases/latest`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'NoonQuranApp/1.1',
        },
      }
    );

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('لم يتم العثور على مستودع أو إصدارات منشورة على GitHub');
      }
      throw new Error(`فشل الاتصال بخادم التحديث (${res.status})`);
    }

    const data = await res.json();
    const tag: string = (data.tag_name || data.name || '').replace(/^v/i, '');
    const assets: any[] = Array.isArray(data.assets) ? data.assets : [];
    const apkAsset =
      assets.find((a) => typeof a?.name === 'string' && a.name.toLowerCase().endsWith('.apk')) ||
      null;

    if (!tag || !apkAsset?.browser_download_url) {
      throw new Error('لا يوجد ملف APK مرفق في آخر إصدار على GitHub');
    }

    if (compareSemver(tag, currentVersion) <= 0) {
      return null;
    }

    return {
      versionName: tag,
      apkUrl: apkAsset.browser_download_url,
      sizeBytes: typeof apkAsset.size === 'number' ? apkAsset.size : undefined,
      releaseNotes:
        (typeof data.body === 'string' && data.body.trim()) ||
        'تحسينات في الأداء وإصلاحات جديدة لتطبيق نُون.',
      publishedAt: data.published_at,
      htmlUrl: data.html_url,
      source: 'github',
    };
  },

  async checkManifestUrl(
    manifestUrl: string,
    currentVersion: string,
    currentVersionCode: number
  ): Promise<ReleaseInfo | null> {
    const cleanUrl = manifestUrl.trim();
    if (!cleanUrl) return null;

    const res = await fetch(cleanUrl, {
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) {
      throw new Error(`تعذر قراءة ملف التحديث (${res.status})`);
    }

    const data = await res.json();
    const remoteVersion = String(data?.versionName || '').replace(/^v/i, '');
    const remoteCode = typeof data?.versionCode === 'number' ? data.versionCode : 0;
    const apkUrl = String(data?.apkUrl || '').trim();

    if (!remoteVersion || !apkUrl) {
      throw new Error('بيانات ملف التحديث غير مكتملة');
    }

    const isNewer =
      compareSemver(remoteVersion, currentVersion) > 0 ||
      (remoteCode > 0 && remoteCode > currentVersionCode);

    if (!isNewer) return null;

    return {
      versionName: remoteVersion,
      versionCode: remoteCode || undefined,
      apkUrl,
      sizeBytes: typeof data.sizeBytes === 'number' ? data.sizeBytes : undefined,
      releaseNotes:
        (typeof data.releaseNotes === 'string' && data.releaseNotes.trim()) ||
        'تحسينات في الأداء وإصلاحات جديدة لتطبيق نُون.',
      publishedAt: data.publishedAt,
      mandatory: Boolean(data.mandatory),
      source: 'manifest',
    };
  },

  async checkForUpdate(params: {
    githubRepo: string;
    manifestUrl: string;
  }): Promise<UpdateCheckResult> {
    const { versionName: currentVersion, versionCode: currentVersionCode } =
      await this.getCurrentAppVersion();

    const repo = normalizeGithubRepo(
      params.githubRepo || UPDATE_CONFIG.DEFAULT_GITHUB_REPO
    );
    const manifest = (
      params.manifestUrl || UPDATE_CONFIG.DEFAULT_MANIFEST_URL
    ).trim();

    if (!repo && !manifest) {
      return {
        hasUpdate: false,
        currentVersion,
        currentVersionCode,
        latestRelease: null,
      };
    }

    let lastError: string | undefined;

    if (repo) {
      try {
        const ghRelease = await this.checkGithubRelease(repo, currentVersion);
        if (ghRelease) {
          return {
            hasUpdate: true,
            currentVersion,
            currentVersionCode,
            latestRelease: ghRelease,
          };
        }
        return {
          hasUpdate: false,
          currentVersion,
          currentVersionCode,
          latestRelease: null,
        };
      } catch (e: any) {
        lastError = e?.message || 'تعذر التحقق من GitHub Releases';
      }
    }

    if (manifest) {
      try {
        const mfRelease = await this.checkManifestUrl(
          manifest,
          currentVersion,
          currentVersionCode
        );
        if (mfRelease) {
          return {
            hasUpdate: true,
            currentVersion,
            currentVersionCode,
            latestRelease: mfRelease,
          };
        }
        return {
          hasUpdate: false,
          currentVersion,
          currentVersionCode,
          latestRelease: null,
        };
      } catch (e: any) {
        lastError = e?.message || 'تعذر التحقق من رابط التحديث';
      }
    }

    return {
      hasUpdate: false,
      currentVersion,
      currentVersionCode,
      latestRelease: null,
      error: lastError,
    };
  },

  async downloadApk(
    apkUrl: string,
    onProgress: (fraction: number, writtenBytes: number, totalBytes: number) => void
  ): Promise<string> {
    const dirInfo = await FileSystem.getInfoAsync(UPDATES_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(UPDATES_DIR, { intermediates: true });
    }

    const destPath = `${UPDATES_DIR}noon-update.apk`;
    // Clear any stale partial APK first
    await FileSystem.deleteAsync(destPath, { idempotent: true }).catch(() => {});

    activeApkDownload = FileSystem.createDownloadResumable(
      apkUrl,
      destPath,
      {},
      (prog) => {
        const written = prog.totalBytesWritten;
        const expected = prog.totalBytesExpectedToWrite;
        const fraction = expected > 0 ? Math.min(1, Math.max(0, written / expected)) : 0;
        onProgress(fraction, written, expected);
      }
    );

    try {
      const result = await activeApkDownload.downloadAsync();
      activeApkDownload = null;

      if (!result || !result.uri || result.status < 200 || result.status >= 300) {
        await FileSystem.deleteAsync(destPath, { idempotent: true }).catch(() => {});
        throw new Error(`فشل تحميل ملف التحديث (${result?.status || 'شبكة'})`);
      }

      const fileInfo = await FileSystem.getInfoAsync(result.uri);
      if (!fileInfo.exists || (fileInfo.size || 0) < 100_000) {
        await FileSystem.deleteAsync(destPath, { idempotent: true }).catch(() => {});
        throw new Error('حجم ملف التحديث المحمل غير صالح');
      }

      return result.uri;
    } catch (e) {
      activeApkDownload = null;
      throw e;
    }
  },

  async cancelApkDownload(): Promise<void> {
    if (activeApkDownload) {
      try {
        await activeApkDownload.pauseAsync();
      } catch {
        // ignore
      }
      activeApkDownload = null;
    }
    await FileSystem.deleteAsync(`${UPDATES_DIR}noon-update.apk`, {
      idempotent: true,
    }).catch(() => {});
  },
};
