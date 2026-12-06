const TrackPlayer = require('react-native-track-player').default;

// Register background media playback service before Expo Router mounts the UI root
TrackPlayer.registerPlaybackService(() => require('./services/playbackService').PlaybackService);

require('expo-router/entry');
