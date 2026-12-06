import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { useShallow } from 'zustand/react/shallow';
import { useAudioStore } from '../store/useAudioStore';
import { PlayIcon, PauseIcon } from './SvgIcons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';

// Isolated progress bar subscriber so MiniPlayer body never re-renders at 1Hz
const MiniProgressBar: React.FC = () => {
  const { positionMillis, durationMillis } = useAudioStore(
    useShallow((s) => ({
      positionMillis: s.positionMillis,
      durationMillis: s.durationMillis,
    }))
  );

  const progressPercent =
    durationMillis > 0
      ? Math.min(100, Math.max(0, (positionMillis / durationMillis) * 100))
      : 0;

  return (
    <View style={styles.progressBarTrack}>
      <View
        style={[
          styles.progressBarFill,
          { width: `${progressPercent}%` },
        ]}
      />
    </View>
  );
};

export const MiniPlayer: React.FC = () => {
  const router = useRouter();
  const { currentSurah, currentReciter, isPlaying, togglePlayPause } = useAudioStore(
    useShallow((s) => ({
      currentSurah: s.currentSurah,
      currentReciter: s.currentReciter,
      isPlaying: s.isPlaying,
      togglePlayPause: s.togglePlayPause,
    }))
  );

  const eq1 = useSharedValue(0.3);
  const eq2 = useSharedValue(0.6);
  const eq3 = useSharedValue(0.4);
  const eq4 = useSharedValue(0.8);
  const eq5 = useSharedValue(0.5);

  useEffect(() => {
    if (isPlaying) {
      eq1.value = withRepeat(withTiming(1, { duration: 420, easing: Easing.inOut(Easing.quad) }), -1, true);
      eq2.value = withRepeat(withTiming(1, { duration: 560, easing: Easing.inOut(Easing.quad) }), -1, true);
      eq3.value = withRepeat(withTiming(1, { duration: 380, easing: Easing.inOut(Easing.quad) }), -1, true);
      eq4.value = withRepeat(withTiming(1, { duration: 620, easing: Easing.inOut(Easing.quad) }), -1, true);
      eq5.value = withRepeat(withTiming(1, { duration: 490, easing: Easing.inOut(Easing.quad) }), -1, true);
    } else {
      eq1.value = withTiming(0.2);
      eq2.value = withTiming(0.35);
      eq3.value = withTiming(0.25);
      eq4.value = withTiming(0.3);
      eq5.value = withTiming(0.2);
    }
  }, [isPlaying]);

  const bar1Style = useAnimatedStyle(() => ({
    transform: [{ scaleY: interpolate(eq1.value, [0, 1], [0.25, 1.0]) }],
  }));
  const bar2Style = useAnimatedStyle(() => ({
    transform: [{ scaleY: interpolate(eq2.value, [0, 1], [0.25, 1.0]) }],
  }));
  const bar3Style = useAnimatedStyle(() => ({
    transform: [{ scaleY: interpolate(eq3.value, [0, 1], [0.25, 1.0]) }],
  }));
  const bar4Style = useAnimatedStyle(() => ({
    transform: [{ scaleY: interpolate(eq4.value, [0, 1], [0.25, 1.0]) }],
  }));
  const bar5Style = useAnimatedStyle(() => ({
    transform: [{ scaleY: interpolate(eq5.value, [0, 1], [0.25, 1.0]) }],
  }));

  if (!currentSurah) return null;

  return (
    <View style={styles.outerContainer}>
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => router.push('/player')}
        style={styles.pillContainer}
      >
        <BlurView intensity={45} tint="dark" style={styles.blurBackground}>
          <View style={styles.contentRow}>
            <View style={styles.leftControlsGroup}>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  togglePlayPause();
                }}
                activeOpacity={0.7}
                style={styles.playButtonAmber}
              >
                {isPlaying ? (
                  <PauseIcon size={18} color="#090D16" />
                ) : (
                  <PlayIcon size={18} color="#090D16" />
                )}
              </TouchableOpacity>

              <View style={styles.equalizerContainer}>
                <Animated.View style={[styles.eqBar, bar1Style]} />
                <Animated.View style={[styles.eqBar, bar2Style]} />
                <Animated.View style={[styles.eqBar, bar3Style]} />
                <Animated.View style={[styles.eqBar, bar4Style]} />
                <Animated.View style={[styles.eqBar, bar5Style]} />
              </View>
            </View>

            <View style={styles.textContainer}>
              <Text numberOfLines={1} style={styles.surahName}>
                {currentSurah.name_arabic}
              </Text>
              <Text numberOfLines={1} style={styles.reciterName}>
                {currentReciter.name_arabic}
              </Text>
            </View>

            <View style={styles.rightThumbBox}>
              <Image
                source={require('../assets/cover_art_medallion.png')}
                style={styles.thumbImage}
                resizeMode="cover"
              />
            </View>
          </View>

          <MiniProgressBar />
        </BlurView>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    bottom: 96,
    left: 16,
    right: 16,
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.6,
    shadowRadius: 18,
    elevation: 16,
  },
  pillContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: 'rgba(245, 166, 35, 0.3)',
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
  },
  blurBackground: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 4,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
  },
  leftControlsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playButtonAmber: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F5A623',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  },
  equalizerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 24,
    paddingHorizontal: 2,
  },
  eqBar: {
    width: 3.5,
    height: 20,
    borderRadius: 2,
    backgroundColor: '#F5A623',
  },
  textContainer: {
    flex: 1,
    marginHorizontal: 12,
    alignItems: 'flex-end',
  },
  surahName: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'right',
  },
  reciterName: {
    fontSize: 12,
    fontFamily: 'Tajawal_500Medium',
    color: '#94A3B8',
    textAlign: 'right',
    marginTop: 1,
  },
  rightThumbBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#F5A623',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#090D16',
  },
  thumbImage: {
    width: 44,
    height: 44,
  },
  progressBarTrack: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#F5A623',
    borderRadius: 2,
  },
});
