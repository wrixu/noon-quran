import TrackPlayer, { Event } from 'react-native-track-player';
import { useAudioStore } from '../store/useAudioStore';

let wasPausedByDuck = false;

export async function PlaybackService() {
  TrackPlayer.addEventListener(Event.RemotePlay, () => {
    useAudioStore.getState().resumeFromRemote();
  });

  TrackPlayer.addEventListener(Event.RemotePause, () => {
    useAudioStore.getState().pauseFromRemote();
  });

  TrackPlayer.addEventListener(Event.RemoteStop, () => {
    useAudioStore.getState().pauseFromRemote();
  });

  TrackPlayer.addEventListener(Event.RemoteNext, () => {
    useAudioStore.getState().playNext();
  });

  TrackPlayer.addEventListener(Event.RemotePrevious, () => {
    useAudioStore.getState().playPrevious();
  });

  TrackPlayer.addEventListener(Event.RemoteSeek, (event) => {
    useAudioStore.getState().seekTo(event.position * 1000);
  });

  TrackPlayer.addEventListener(Event.RemoteJumpForward, async (event) => {
    await useAudioStore.getState().skipForward(event.interval || 15);
  });

  TrackPlayer.addEventListener(Event.RemoteJumpBackward, async (event) => {
    await useAudioStore.getState().skipBackward(event.interval || 15);
  });

  TrackPlayer.addEventListener(Event.RemoteDuck, async (event) => {
    if (event.permanent) {
      wasPausedByDuck = false;
      await useAudioStore.getState().pauseFromRemote();
    } else if (event.paused) {
      wasPausedByDuck = useAudioStore.getState().isPlaying;
      await useAudioStore.getState().pauseFromRemote();
    } else if (wasPausedByDuck) {
      wasPausedByDuck = false;
      await useAudioStore.getState().resumeFromRemote();
    }
  });
}
