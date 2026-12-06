import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { UPDATE_CONFIG } from '../constants/updateConfig';
import { ReleaseInfo, updateService } from '../services/updateService';

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'up-to-date'
  | 'downloading'
  | 'ready-to-install'
  | 'permission-required'
  | 'installing'
  | 'error';

interface UpdateState {
  githubRepo: string;
  manifestUrl: string;
  skippedVersion: string | null;
  lastCheckedAt: number | null;

  // Runtime state
  currentVersionName: string;
  currentVersionCode: number;
  status: UpdateStatus;
  availableRelease: ReleaseInfo | null;
  downloadedApkPath: string | null;
  downloadProgress: number;
  downloadedMB: number;
  totalMB: number;
  errorMessage: string | null;
  modalVisible: boolean;
  hasAutoCheckedThisSession: boolean;

  // Actions
  initVersionInfo: () => Promise<void>;
  setUpdateSources: (githubRepo: string, manifestUrl: string) => void;
  checkForUpdates: (silent?: boolean) => Promise<void>;
  startDownloadAndInstall: () => Promise<void>;
  cancelDownload: () => Promise<void>;
  retryInstallAfterPermission: () => Promise<void>;
  openPermissionSettings: () => Promise<void>;
  skipCurrentVersion: () => void;
  openUpdateModal: () => void;
  closeUpdateModal: () => void;
}

export const useUpdateStore = create<UpdateState>()(
  persist(
    (set, get) => ({
      githubRepo: UPDATE_CONFIG.DEFAULT_GITHUB_REPO,
      manifestUrl: UPDATE_CONFIG.DEFAULT_MANIFEST_URL,
      skippedVersion: null,
      lastCheckedAt: null,

      currentVersionName: UPDATE_CONFIG.FALLBACK_VERSION_NAME,
      currentVersionCode: UPDATE_CONFIG.FALLBACK_VERSION_CODE,
      status: 'idle',
      availableRelease: null,
      downloadedApkPath: null,
      downloadProgress: 0,
      downloadedMB: 0,
      totalMB: 0,
      errorMessage: null,
      modalVisible: false,
      hasAutoCheckedThisSession: false,

      initVersionInfo: async () => {
        const info = await updateService.getCurrentAppVersion();
        set({
          currentVersionName: info.versionName,
          currentVersionCode: info.versionCode,
        });
      },

      setUpdateSources: (githubRepo: string, manifestUrl: string) => {
        set({
          githubRepo: githubRepo.trim(),
          manifestUrl: manifestUrl.trim(),
          skippedVersion: null,
          errorMessage: null,
        });
      },

      checkForUpdates: async (silent: boolean = false) => {
        const { githubRepo, manifestUrl, skippedVersion, status } = get();
        if (status === 'downloading' || status === 'installing') {
          if (!silent) set({ modalVisible: true });
          return;
        }

        const hasSource = Boolean(githubRepo.trim() || manifestUrl.trim());
        if (!hasSource) {
          await get().initVersionInfo();
          if (!silent) {
            set({
              status: 'idle',
              errorMessage: null,
              modalVisible: true,
            });
          }
          return;
        }

        set({
          status: 'checking',
          errorMessage: null,
          hasAutoCheckedThisSession: true,
          ...(silent ? {} : { modalVisible: true }),
        });

        const res = await updateService.checkForUpdate({ githubRepo, manifestUrl });

        if (res.error) {
          set({
            currentVersionName: res.currentVersion,
            currentVersionCode: res.currentVersionCode,
            status: silent ? 'idle' : 'error',
            errorMessage: silent ? null : res.error,
            lastCheckedAt: Date.now(),
          });
          return;
        }

        if (res.hasUpdate && res.latestRelease) {
          const isSkipped = skippedVersion === res.latestRelease.versionName;
          set({
            currentVersionName: res.currentVersion,
            currentVersionCode: res.currentVersionCode,
            status: 'available',
            availableRelease: res.latestRelease,
            lastCheckedAt: Date.now(),
            modalVisible: silent ? !isSkipped : true,
          });
        } else {
          set({
            currentVersionName: res.currentVersion,
            currentVersionCode: res.currentVersionCode,
            status: 'up-to-date',
            availableRelease: null,
            lastCheckedAt: Date.now(),
          });
        }
      },

      startDownloadAndInstall: async () => {
        const { availableRelease, downloadedApkPath } = get();
        if (!availableRelease?.apkUrl) return;

        try {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        } catch {}

        // If already downloaded for this session, go straight to permission / install
        if (downloadedApkPath) {
          await get().retryInstallAfterPermission();
          return;
        }

        set({
          status: 'downloading',
          downloadProgress: 0.01,
          downloadedMB: 0,
          totalMB: availableRelease.sizeBytes
            ? Math.round((availableRelease.sizeBytes / (1024 * 1024)) * 10) / 10
            : 0,
          errorMessage: null,
        });

        try {
          const apkUri = await updateService.downloadApk(
            availableRelease.apkUrl,
            (fraction, written, total) => {
              const writtenMB = Math.round((written / (1024 * 1024)) * 10) / 10;
              const totMB =
                total > 0
                  ? Math.round((total / (1024 * 1024)) * 10) / 10
                  : get().totalMB;
              set({
                downloadProgress: fraction,
                downloadedMB: writtenMB,
                totalMB: totMB,
              });
            }
          );

          set({
            downloadedApkPath: apkUri,
            downloadProgress: 1,
            status: 'ready-to-install',
          });

          const canInstall = await updateService.canInstallPackages();
          if (!canInstall) {
            set({ status: 'permission-required' });
            return;
          }

          set({ status: 'installing' });
          await updateService.installDownloadedApk(apkUri);
          set({ status: 'ready-to-install' });
        } catch (err: any) {
          if (err?.code === 'PERMISSION_REQUIRED') {
            set({ status: 'permission-required', errorMessage: null });
          } else {
            set({
              status: 'error',
              errorMessage: err?.message || 'حدث خطأ أثناء تحميل التحديث',
            });
          }
        }
      },

      cancelDownload: async () => {
        await updateService.cancelApkDownload();
        set({
          status: get().availableRelease ? 'available' : 'idle',
          downloadProgress: 0,
          downloadedMB: 0,
          downloadedApkPath: null,
        });
      },

      openPermissionSettings: async () => {
        try {
          await updateService.openInstallPermissionSettings();
        } catch (e: any) {
          set({
            status: 'error',
            errorMessage: e?.message || 'تعذر فتح إعدادات السماح بالتثبيت',
          });
        }
      },

      retryInstallAfterPermission: async () => {
        const { downloadedApkPath } = get();
        if (!downloadedApkPath) return;

        const allowed = await updateService.canInstallPackages();
        if (!allowed) {
          set({ status: 'permission-required' });
          return;
        }

        try {
          set({ status: 'installing', errorMessage: null });
          await updateService.installDownloadedApk(downloadedApkPath);
          set({ status: 'ready-to-install' });
        } catch (err: any) {
          if (err?.code === 'PERMISSION_REQUIRED') {
            set({ status: 'permission-required' });
          } else {
            set({
              status: 'error',
              errorMessage: err?.message || 'تعذر بدء تثبيت التحديث',
            });
          }
        }
      },

      skipCurrentVersion: () => {
        const ver = get().availableRelease?.versionName || null;
        set({
          skippedVersion: ver,
          modalVisible: false,
        });
      },

      openUpdateModal: () => {
        set({ modalVisible: true });
      },

      closeUpdateModal: () => {
        set({ modalVisible: false });
      },
    }),
    {
      name: 'noon-quran-updater-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        githubRepo: state.githubRepo,
        manifestUrl: state.manifestUrl,
        skippedVersion: state.skippedVersion,
        lastCheckedAt: state.lastCheckedAt,
      }),
      merge: (persisted: any, current) => {
        if (!persisted || typeof persisted !== 'object') return current;
        return {
          ...current,
          ...persisted,
          githubRepo: persisted.githubRepo?.trim() || current.githubRepo,
          manifestUrl: persisted.manifestUrl?.trim() || current.manifestUrl,
        };
      },
    }
  )
);
