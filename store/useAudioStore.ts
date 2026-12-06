import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Surah, Reciter, RECITERS, ALL_SURAHS } from '../constants/mockData';
import { audioService } from '../services/audioService';
import { downloadService, DownloadedEntry } from '../services/downloadService';
import { QuranApiService, AyahVerse } from '../services/quranApi';

export type RepeatMode = 'off' | 'one' | 'all' | 'ab';

function resolveSafeSurahForReciter(surah: Surah, reciter: Reciter): Surah {
  return surah;
}

function getNextAvailableSurah(
  queue: Surah[],
  currentSurah: Surah | null,
  reciter: Reciter,
  direction: 1 | -1
): Surah | null {
  const list = queue.length > 0 ? queue : ALL_SURAHS;
  if (list.length === 0) return null;
  const currentIdx = currentSurah ? list.findIndex((s) => s.id === currentSurah.id) : -1;
  const startIdx = currentIdx >= 0 ? currentIdx : 0;

  for (let step = 1; step <= list.length; step++) {
    const idx = (startIdx + direction * step + list.length) % list.length;
    const candidate = list[idx];
    if (!reciter.available_surahs || reciter.available_surahs.includes(candidate.number)) {
      return candidate;
    }
  }
  return list[0];
}

interface AudioState {
  currentSurah: Surah | null;
  currentReciter: Reciter;
  isPlaying: boolean;
  isBuffering: boolean;
  positionMillis: number;
  durationMillis: number;
  repeatMode: RepeatMode;
  playbackRate: number;
  favorites: number[];
  downloadedEntries: DownloadedEntry[];
  downloadProgress: Record<string, number>;
  totalStorageMB: number;
  queue: Surah[];
  playbackPositions: Record<string, number>; // keyed by `${reciterId}_${surahId}`

  // Real-time Ayah Synchronization
  activeAyahs: AyahVerse[];
  currentAyahNumber: number;
  isLoadingAyahs: boolean;

  // Sleep Timer
  sleepTimerMinutes: number | null;
  sleepTimerRemainingSeconds: number | null;
  sleepTimerIntervalId: any | null;

  // Actions
  setQueue: (surahs: Surah[]) => void;
  playPlaylist: (surahIds: number[], reciterId?: string) => Promise<void>;
  playSurah: (surah: Surah, reciter?: Reciter) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  resumeFromRemote: () => Promise<void>;
  pauseFromRemote: () => Promise<void>;
  seekTo: (positionMillis: number) => Promise<void>;
  seekToAyah: (fromMs: number, ayahNum?: number) => Promise<void>;
  skipForward: (seconds?: number) => Promise<void>;
  skipBackward: (seconds?: number) => Promise<void>;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  setReciter: (reciter: Reciter) => Promise<void>;
  setPlaybackRate: (rate: number) => Promise<void>;
  toggleFavorite: (surahId: number) => void;
  setRepeatMode: (mode: RepeatMode) => void;
  setSleepTimer: (minutes: number | null) => void;
  clearSleepTimer: () => void;
  downloadSurah: (surah: Surah, reciter?: Reciter) => Promise<void>;
  deleteDownload: (surahNumber: number, reciterId: string) => Promise<void>;
  loadDownloads: () => Promise<void>;
  loadAyahsForCurrentSurah: () => Promise<void>;
}

let lastSavedTickMs = 0;

export const useAudioStore = create<AudioState>()(
  persist(
    (set, get) => {
      // Two-way synchronization from Native TrackPlayer (Notification, Lock Screen, Bluetooth)
      audioService.setListeners(
        (isPlaying, isBuffering) => {
          set({ isPlaying, isBuffering });
        },
        (positionMillis, durationMillis) => {
          const {
            activeAyahs,
            currentAyahNumber,
            repeatMode,
            currentSurah,
            currentReciter,
            playbackPositions,
          } = get();

          let matchedAyahNum = currentAyahNumber;
          let activeAyahObj: AyahVerse | undefined;

          if (activeAyahs && activeAyahs.length > 0) {
            const found = activeAyahs.find(
              (a) => positionMillis >= a.timestamp_from && positionMillis < a.timestamp_to
            );
            if (found) {
              activeAyahObj = found;
              if (found.verse_number !== currentAyahNumber) {
                matchedAyahNum = found.verse_number;
              }
            }
          }

          // A-B Memorization Loop Mode: Repeat current active Ayah smoothly
          if (
            repeatMode === 'ab' &&
            activeAyahObj &&
            positionMillis >= activeAyahObj.timestamp_to - 200
          ) {
            audioService.seekTo(activeAyahObj.timestamp_from);
            return;
          }

          // Save position cleanly every >=3s to avoid unnecessary object churn
          let updatedPositions = playbackPositions;
          if (
            currentSurah &&
            positionMillis > 1000 &&
            Math.abs(positionMillis - lastSavedTickMs) >= 3000
          ) {
            lastSavedTickMs = positionMillis;
            const posKey = `${currentReciter.id}_${currentSurah.id}`;
            updatedPositions = {
              ...playbackPositions,
              [posKey]: positionMillis,
            };
          }

          set((state) => ({
            positionMillis,
            currentAyahNumber: matchedAyahNum,
            playbackPositions: updatedPositions,
            durationMillis: durationMillis > 0 ? durationMillis : state.durationMillis,
          }));
        },
        () => {
          const { repeatMode, sleepTimerMinutes, activeAyahs, currentAyahNumber } = get();
          if (sleepTimerMinutes === -1) {
            get().clearSleepTimer();
            audioService.pause();
            set({ isPlaying: false });
            return;
          }
          if (repeatMode === 'ab') {
            const activeAyahObj = activeAyahs?.find((a) => a.verse_number === currentAyahNumber);
            if (activeAyahObj) {
              audioService.seekTo(activeAyahObj.timestamp_from);
              audioService.play();
              return;
            }
          }
          if (repeatMode === 'one') {
            audioService.seekTo(0);
            audioService.play();
          } else {
            get().playNext();
          }
        },
        (errMsg) => {
          console.warn('Native playback stream error:', errMsg);
          set({ isBuffering: false, isPlaying: false });
        }
      );

      return {
        currentSurah: ALL_SURAHS[17], // Default Surah Al-Kahf
        currentReciter: RECITERS[0], // Sheikh Abdulbasit Abdulsamad
        isPlaying: false,
        isBuffering: false,
        positionMillis: 0,
        durationMillis: ALL_SURAHS[17].duration_seconds * 1000,
        repeatMode: 'off',
        playbackRate: 1.0,
        favorites: [18, 67, 36, 55],
        downloadedEntries: [],
        downloadProgress: {},
        totalStorageMB: 0,
        queue: ALL_SURAHS,
        playbackPositions: {},
        activeAyahs: [],
        currentAyahNumber: 1,
        isLoadingAyahs: false,
        sleepTimerMinutes: null,
        sleepTimerRemainingSeconds: null,
        sleepTimerIntervalId: null,

        setQueue: (surahs: Surah[]) => {
          if (Array.isArray(surahs) && surahs.length > 0) {
            set({ queue: surahs });
          }
        },

        playPlaylist: async (surahIds: number[], reciterId?: string) => {
          const allSurahs = get().queue.length >= 114 ? get().queue : ALL_SURAHS;
          const playlistQueue = surahIds
            .map((id) => allSurahs.find((s) => s.id === id))
            .filter((s): s is Surah => Boolean(s));
          if (playlistQueue.length === 0) return;

          const targetReciter =
            (reciterId && RECITERS.find((r) => r.id === reciterId)) || get().currentReciter;

          set({ queue: playlistQueue });
          await get().playSurah(playlistQueue[0], targetReciter);
        },

        loadAyahsForCurrentSurah: async () => {
          const { currentSurah, currentReciter, positionMillis } = get();
          if (!currentSurah) return;
          set({ isLoadingAyahs: true });
          try {
            const ayahs = await QuranApiService.getSurahAyahs(
              currentSurah.number,
              currentSurah.duration_seconds,
              currentReciter.mp3quran_read_id
            );
            let matchedAyah = 1;
            if (positionMillis > 0 && ayahs.length > 0) {
              const found = ayahs.find(
                (a) => positionMillis >= a.timestamp_from && positionMillis < a.timestamp_to
              );
              if (found) matchedAyah = found.verse_number;
            }
            set({ activeAyahs: ayahs, currentAyahNumber: matchedAyah, isLoadingAyahs: false });
          } catch (e) {
            console.warn('Failed to load ayahs:', e);
            set({ isLoadingAyahs: false });
          }
        },

        playSurah: async (surah: Surah, customReciter?: Reciter) => {
          let reciter = customReciter || get().currentReciter;
          // If reciter lacks this specific surah (e.g. partial reciter), gracefully pick Abdulbasit
          if (reciter.available_surahs && !reciter.available_surahs.includes(surah.number)) {
            reciter = RECITERS[0];
          }

          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          } catch {}

          const posKey = `${reciter.id}_${surah.id}`;
          const savedPos = get().playbackPositions[posKey] || 0;
          const totalMs = surah.duration_seconds * 1000;
          const initialPos = savedPos > 3000 && savedPos < totalMs - 5000 ? savedPos : 0;
          const currentRate = get().playbackRate;
          lastSavedTickMs = initialPos;

          set({
            currentSurah: surah,
            currentReciter: reciter,
            isPlaying: true,
            isBuffering: true,
            positionMillis: initialPos,
            currentAyahNumber: 1,
            durationMillis: totalMs,
          });

          get().loadAyahsForCurrentSurah();

          try {
            await audioService.loadAndPlay(surah, reciter, initialPos, currentRate);
            set({ isBuffering: false, isPlaying: true });
          } catch (e) {
            console.warn('Playback error:', e);
            set({ isBuffering: false, isPlaying: false });
          }
        },

        togglePlayPause: async () => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          } catch {}

          const { isPlaying, currentSurah, currentReciter, positionMillis, playbackRate } = get();
          if (!currentSurah) {
            await get().playSurah(ALL_SURAHS[17], currentReciter);
            return;
          }

          const nextPlaying = !isPlaying;
          set({ isPlaying: nextPlaying });

          try {
            const hasTrack = await audioService.hasActiveTrack();
            if (!hasTrack) {
              if (nextPlaying) {
                set({ isBuffering: true });
                await audioService.loadAndPlay(
                  currentSurah,
                  currentReciter,
                  positionMillis > 0 ? positionMillis : 0,
                  playbackRate
                );
                get().loadAyahsForCurrentSurah();
                set({ isBuffering: false });
              }
            } else {
              if (nextPlaying) {
                await audioService.play();
              } else {
                await audioService.pause();
              }
            }
          } catch (err) {
            console.warn('Playback toggle error:', err);
            set({ isBuffering: false, isPlaying: false });
          }
        },

        resumeFromRemote: async () => {
          const { currentSurah, currentReciter, positionMillis, playbackRate } = get();
          set({ isPlaying: true });
          try {
            const hasTrack = await audioService.hasActiveTrack();
            if (!hasTrack && currentSurah) {
              await audioService.loadAndPlay(
                currentSurah,
                currentReciter,
                positionMillis > 0 ? positionMillis : 0,
                playbackRate
              );
            } else {
              await audioService.play();
            }
          } catch (err) {
            console.warn('Remote play error:', err);
          }
        },

        pauseFromRemote: async () => {
          set({ isPlaying: false });
          try {
            await audioService.pause();
          } catch (err) {
            console.warn('Remote pause error:', err);
          }
        },

        seekTo: async (positionMillis: number) => {
          const { activeAyahs, currentAyahNumber } = get();
          let matchedAyah = currentAyahNumber;
          if (activeAyahs && activeAyahs.length > 0) {
            const found = activeAyahs.find(
              (a) => positionMillis >= a.timestamp_from && positionMillis < a.timestamp_to
            );
            if (found) matchedAyah = found.verse_number;
          }
          set({ positionMillis, currentAyahNumber: matchedAyah });
          await audioService.seekTo(positionMillis);
        },

        seekToAyah: async (fromMs: number, ayahNum?: number) => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          } catch {}

          set((state) => ({
            positionMillis: fromMs,
            currentAyahNumber: ayahNum ?? state.currentAyahNumber,
          }));
          await audioService.seekTo(fromMs);
        },

        skipForward: async (seconds: number = 15) => {
          await audioService.skipForward(seconds);
        },

        skipBackward: async (seconds: number = 15) => {
          await audioService.skipBackward(seconds);
        },

        playNext: async () => {
          const { currentSurah, queue, currentReciter } = get();
          const nextSurah = getNextAvailableSurah(queue, currentSurah, currentReciter, 1);
          if (nextSurah) {
            await get().playSurah(resolveSafeSurahForReciter(nextSurah, currentReciter), currentReciter);
          }
        },

        playPrevious: async () => {
          const { currentSurah, queue, currentReciter, positionMillis } = get();
          if (positionMillis > 3000) {
            await get().seekTo(0);
            return;
          }
          const prevSurah = getNextAvailableSurah(queue, currentSurah, currentReciter, -1);
          if (prevSurah) {
            await get().playSurah(resolveSafeSurahForReciter(prevSurah, currentReciter), currentReciter);
          }
        },

        setReciter: async (reciter: Reciter) => {
          const { currentSurah, isPlaying, playbackRate } = get();
          set({ currentReciter: reciter });
          if (currentSurah) {
            get().loadAyahsForCurrentSurah();
            if (isPlaying) {
              const targetSurah =
                reciter.available_surahs && !reciter.available_surahs.includes(currentSurah.number)
                  ? ALL_SURAHS[0]
                  : currentSurah;
              await audioService.loadAndPlay(targetSurah, reciter, 0, playbackRate);
            }
          }
        },

        setPlaybackRate: async (rate: number) => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          } catch {}
          set({ playbackRate: rate });
          await audioService.setPlaybackRate(rate);
        },

        toggleFavorite: (surahId: number) => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          } catch {}
          set((state) => {
            const exists = state.favorites.includes(surahId);
            return {
              favorites: exists
                ? state.favorites.filter((id) => id !== surahId)
                : [...state.favorites, surahId],
            };
          });
        },

        setRepeatMode: (mode: RepeatMode) => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          } catch {}
          set({ repeatMode: mode });
          audioService.setRepeatMode(mode);
        },

        downloadSurah: async (surah: Surah, customReciter?: Reciter) => {
          const reciter = customReciter || get().currentReciter;
          const key = downloadService.getItemKey(surah.number, reciter.id);

          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          } catch {}

          set((state) => ({
            downloadProgress: { ...state.downloadProgress, [key]: 0.01 },
          }));

          try {
            await downloadService.downloadSurah(surah, reciter, (progress) => {
              set((state) => ({
                downloadProgress: { ...state.downloadProgress, [key]: progress },
              }));
            });

            set((state) => {
              const newProgress = { ...state.downloadProgress };
              delete newProgress[key];
              return { downloadProgress: newProgress };
            });

            await get().loadDownloads();
          } catch (err) {
            console.warn('Download error:', err);
            set((state) => {
              const newProgress = { ...state.downloadProgress };
              delete newProgress[key];
              return { downloadProgress: newProgress };
            });
          }
        },

        deleteDownload: async (surahNumber: number, reciterId: string) => {
          try {
            await downloadService.deleteSurah(surahNumber, reciterId);
            await get().loadDownloads();
          } catch (e) {
            console.warn('Delete error:', e);
          }
        },

        loadDownloads: async () => {
          try {
            const { items, totalMB } = await downloadService.getDownloadedItems();
            set({
              downloadedEntries: items,
              totalStorageMB: totalMB,
            });
          } catch (e) {
            console.warn('Failed to load downloads:', e);
          }
        },

        setSleepTimer: (minutes: number | null) => {
          const { sleepTimerIntervalId } = get();
          if (sleepTimerIntervalId) clearInterval(sleepTimerIntervalId);

          if (minutes === null) {
            audioService.setVolume(1.0).catch(() => {});
            set({
              sleepTimerMinutes: null,
              sleepTimerRemainingSeconds: null,
              sleepTimerIntervalId: null,
            });
            return;
          }

          if (minutes === -1) {
            audioService.setVolume(1.0).catch(() => {});
            set({
              sleepTimerMinutes: -1,
              sleepTimerRemainingSeconds: null,
              sleepTimerIntervalId: null,
            });
            return;
          }

          const totalSeconds = minutes * 60;
          set({
            sleepTimerMinutes: minutes,
            sleepTimerRemainingSeconds: totalSeconds,
          });

          const intervalId = setInterval(async () => {
            const { sleepTimerRemainingSeconds } = get();
            if (sleepTimerRemainingSeconds === null || sleepTimerRemainingSeconds <= 1) {
              clearInterval(intervalId);
              await audioService.setVolume(1.0);
              audioService.pause();
              set({
                isPlaying: false,
                sleepTimerMinutes: null,
                sleepTimerRemainingSeconds: null,
                sleepTimerIntervalId: null,
              });
            } else {
              const nextSec = sleepTimerRemainingSeconds - 1;
              if (nextSec <= 10) {
                const vol = Math.max(0, nextSec / 10);
                audioService.setVolume(vol).catch(() => {});
              }
              set({ sleepTimerRemainingSeconds: nextSec });
            }
          }, 1000);

          set({ sleepTimerIntervalId: intervalId });
        },

        clearSleepTimer: () => {
          const { sleepTimerIntervalId } = get();
          if (sleepTimerIntervalId) clearInterval(sleepTimerIntervalId);
          audioService.setVolume(1.0).catch(() => {});
          set({
            sleepTimerMinutes: null,
            sleepTimerRemainingSeconds: null,
            sleepTimerIntervalId: null,
          });
        },
      };
    },
    {
      name: 'noon-quran-audio-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentSurah: state.currentSurah,
        currentReciterId: state.currentReciter.id,
        repeatMode: state.repeatMode,
        playbackRate: state.playbackRate,
        favorites: state.favorites,
        playbackPositions: state.playbackPositions,
      }),
      merge: (persisted: any, current) => {
        if (!persisted || typeof persisted !== 'object') return current;
        const resolvedReciter =
          RECITERS.find((r) => r.id === persisted.currentReciterId) || current.currentReciter;
        const resolvedSurah =
          (persisted.currentSurah?.id &&
            ALL_SURAHS.find((s) => s.id === persisted.currentSurah.id)) ||
          persisted.currentSurah ||
          current.currentSurah;

        const posKey = resolvedSurah ? `${resolvedReciter.id}_${resolvedSurah.id}` : '';
        const savedPos =
          (posKey && persisted.playbackPositions?.[posKey]) || 0;

        return {
          ...current,
          favorites: Array.isArray(persisted.favorites)
            ? persisted.favorites
            : current.favorites,
          playbackRate:
            typeof persisted.playbackRate === 'number'
              ? persisted.playbackRate
              : current.playbackRate,
          repeatMode: persisted.repeatMode || current.repeatMode,
          playbackPositions: persisted.playbackPositions || {},
          currentReciter: resolvedReciter,
          currentSurah: resolvedSurah,
          positionMillis: savedPos,
          durationMillis: resolvedSurah
            ? resolvedSurah.duration_seconds * 1000
            : current.durationMillis,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.loadDownloads().catch(() => {});
          state.loadAyahsForCurrentSurah().catch(() => {});
        }
      },
    }
  )
);
