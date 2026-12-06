import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  Event,
  RepeatMode as TrackRepeatMode,
  State,
} from 'react-native-track-player';
import { Surah, Reciter, formatSurahNumber } from '../constants/mockData';
import { downloadService } from './downloadService';

class AudioService {
  private isInitialized = false;
  private setupPromise: Promise<void> | null = null;
  private listenersAttached = false;

  private onStateChangeCallback: ((isPlaying: boolean, isBuffering: boolean) => void) | null = null;
  private onProgressCallback: ((positionMillis: number, durationMillis: number) => void) | null = null;
  private onTrackEndedCallback: (() => void) | null = null;
  private onErrorCallback: ((message: string) => void) | null = null;

  async setupPlayer(): Promise<void> {
    if (this.isInitialized) return;
    if (this.setupPromise) return this.setupPromise;

    this.setupPromise = (async () => {
      try {
        try {
          await TrackPlayer.setupPlayer({
            autoHandleInterruptions: true,
          });
        } catch (err: any) {
          // Ignore harmless already-initialized exception on hot reload
          if (!String(err?.message || err).includes('already been initialized')) {
            throw err;
          }
        }

        await TrackPlayer.updateOptions({
          android: {
            appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
            alwaysPauseOnInterruption: true,
          },
          color: 0xFFF5A623,
          icon: require('../assets/ic_notification_noon.png'),
          forwardJumpInterval: 15,
          backwardJumpInterval: 15,
          capabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
            Capability.SkipToPrevious,
            Capability.SeekTo,
            Capability.JumpForward,
            Capability.JumpBackward,
          ],
          compactCapabilities: [
            Capability.SkipToPrevious,
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
          ],
          notificationCapabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
            Capability.SkipToPrevious,
            Capability.SeekTo,
          ],
          progressUpdateEventInterval: 1,
        });

        if (!this.listenersAttached) {
          TrackPlayer.addEventListener(Event.PlaybackState, (event) => {
            const isBuffering =
              event.state === State.Buffering || event.state === State.Loading;
            const isPlaying = event.state === State.Playing || isBuffering;
            if (this.onStateChangeCallback) {
              this.onStateChangeCallback(isPlaying, isBuffering);
            }
          });

          TrackPlayer.addEventListener(Event.PlaybackProgressUpdated, (event) => {
            if (this.onProgressCallback) {
              this.onProgressCallback(event.position * 1000, event.duration * 1000);
            }
          });

          TrackPlayer.addEventListener(Event.PlaybackQueueEnded, () => {
            if (this.onTrackEndedCallback) {
              this.onTrackEndedCallback();
            }
          });

          TrackPlayer.addEventListener(Event.PlaybackError, (event) => {
            if (this.onErrorCallback) {
              this.onErrorCallback(event.message || 'Playback stream error');
            }
          });

          this.listenersAttached = true;
        }

        this.isInitialized = true;
      } catch (e) {
        console.warn('TrackPlayer setup warning:', e);
      } finally {
        this.setupPromise = null;
      }
    })();

    return this.setupPromise;
  }

  setListeners(
    onStateChange: (isPlaying: boolean, isBuffering: boolean) => void,
    onProgress: (positionMillis: number, durationMillis: number) => void,
    onTrackEnded: () => void,
    onError?: (message: string) => void
  ) {
    this.onStateChangeCallback = onStateChange;
    this.onProgressCallback = onProgress;
    this.onTrackEndedCallback = onTrackEnded;
    this.onErrorCallback = onError || null;
  }

  async hasActiveTrack(): Promise<boolean> {
    if (!this.isInitialized) {
      await this.setupPlayer();
    }
    try {
      const idx = await TrackPlayer.getActiveTrackIndex();
      return idx !== undefined && idx !== null;
    } catch {
      return false;
    }
  }

  async loadAndPlay(
    surah: Surah,
    reciter: Reciter,
    initialPositionMillis: number = 0,
    playbackRate: number = 1.0
  ) {
    await this.setupPlayer();
    const formattedNum = formatSurahNumber(surah.number);
    let audioUrl = `${reciter.server_url}/${formattedNum}.mp3`;

    // Play directly from device storage when downloaded (0ms buffering)
    try {
      const localUri = await downloadService.getLocalAudioUri(surah.number, reciter.id);
      if (localUri) {
        audioUrl = localUri;
      }
    } catch (e) {
      console.warn('Local audio check skipped:', e);
    }

    await TrackPlayer.reset();
    await TrackPlayer.setVolume(1.0);
    await TrackPlayer.add({
      id: `${surah.id}-${reciter.id}`,
      url: audioUrl,
      title: surah.name_arabic,
      artist: `${reciter.name_arabic} — ${reciter.rewaya}`,
      album: 'القرآن الكريم — نُـــون',
      // Passing require(...) directly resolves cleanly in both Debug and Release APK drawables
      artwork: require('../assets/noon_logo.png'),
      duration: surah.duration_seconds,
    });

    if (initialPositionMillis > 0) {
      await TrackPlayer.seekTo(initialPositionMillis / 1000);
    }
    if (playbackRate !== 1.0) {
      await TrackPlayer.setRate(playbackRate);
    }
    await TrackPlayer.play();
  }

  async play() {
    await this.setupPlayer();
    await TrackPlayer.setVolume(1.0);
    await TrackPlayer.play();
  }

  async pause() {
    if (!this.isInitialized) return;
    await TrackPlayer.pause();
  }

  async seekTo(positionMillis: number) {
    if (!this.isInitialized) return;
    await TrackPlayer.seekTo(Math.max(0, positionMillis) / 1000);
  }

  async skipForward(seconds: number = 15) {
    if (!this.isInitialized) return;
    const progress = await TrackPlayer.getProgress();
    await TrackPlayer.seekTo(Math.min(progress.duration, progress.position + seconds));
  }

  async skipBackward(seconds: number = 15) {
    if (!this.isInitialized) return;
    const progress = await TrackPlayer.getProgress();
    await TrackPlayer.seekTo(Math.max(0, progress.position - seconds));
  }

  async setVolume(volume: number) {
    if (!this.isInitialized) return;
    try {
      await TrackPlayer.setVolume(Math.max(0, Math.min(1.0, volume)));
    } catch (e) {
      console.warn('Set volume error:', e);
    }
  }

  async setRepeatMode(mode: 'off' | 'one' | 'all' | 'ab') {
    if (!this.isInitialized) return;
    if (mode === 'one') {
      await TrackPlayer.setRepeatMode(TrackRepeatMode.Track);
    } else {
      // 'all' advances through Zustand's full queue via PlaybackQueueEnded
      await TrackPlayer.setRepeatMode(TrackRepeatMode.Off);
    }
  }

  async setPlaybackRate(rate: number) {
    if (!this.isInitialized) return;
    await TrackPlayer.setRate(rate);
  }

  async stop() {
    if (!this.isInitialized) return;
    await TrackPlayer.reset();
  }
}

export const audioService = new AudioService();
