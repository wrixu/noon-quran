import React, { useEffect } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/theme';

interface AmbientWaveCoverProps {
  isPlaying: boolean;
  size?: number;
}

export const AmbientWaveCover: React.FC<AmbientWaveCoverProps> = ({
  isPlaying,
  size = 280,
}) => {
  // Gentle breathing aura opacity/scale - pure GPU transform
  const breath = useSharedValue(0);
  const glowPulse = useSharedValue(0);

  useEffect(() => {
    if (isPlaying) {
      breath.value = withRepeat(
        withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.quad) }),
        -1,
        true
      );
      glowPulse.value = withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      );
    } else {
      breath.value = withTiming(0, { duration: 700 });
      glowPulse.value = withTiming(0, { duration: 700 });
    }
  }, [isPlaying]);

  const animatedAuraStyle = useAnimatedStyle(() => {
    const scale = interpolate(breath.value, [0, 1], [0.94, 1.06]);
    const opacity = interpolate(breath.value, [0, 1], [0.2, 0.65]);
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  const animatedDiscStyle = useAnimatedStyle(() => {
    const scale = interpolate(breath.value, [0, 1], [1.0, 1.018]);
    return {
      transform: [{ scale }],
    };
  });

  const animatedGoldGlowStyle = useAnimatedStyle(() => {
    const opacity = interpolate(glowPulse.value, [0, 1], [0.15, 0.5]);
    const scale = interpolate(glowPulse.value, [0, 1], [0.98, 1.03]);
    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* 1. Ambient Breathing Golden Backlight Glow */}
      <Animated.View
        style={[
          styles.glowBackdrop,
          {
            width: size * 0.96,
            height: size * 0.96,
            borderRadius: (size * 0.96) / 2,
          },
          animatedAuraStyle,
        ]}
      >
        <LinearGradient
          colors={['rgba(245, 166, 35, 0.55)', 'rgba(255, 90, 0, 0.3)', 'transparent']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* 2. Elevated Neumorphic Outer Bezel Ring */}
      <Animated.View
        style={[
          styles.bezelRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
          animatedDiscStyle,
        ]}
      >
        {/* Disc Rim Highlight */}
        <LinearGradient
          colors={['#2D3748', '#1A202C', '#0F172A']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        {/* 3. The Exquisite Islamic Arabesque & Desert Dunes Medallion Artwork */}
        <View
          style={[
            styles.artworkInnerContainer,
            {
              width: size - 16,
              height: size - 16,
              borderRadius: (size - 16) / 2,
            },
          ]}
        >
          <Image
            source={require('../assets/cover_art_medallion.png')}
            style={styles.artworkImage}
            resizeMode="cover"
          />

          {/* Rhythmic Gold Particle/Aura Ring inside Medallion */}
          <Animated.View
            style={[
              styles.innerGlowRing,
              animatedGoldGlowStyle,
            ]}
          />

          {/* Subtle Glassmorphic inner vignette rim */}
          <View style={styles.vignetteOverlay} />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  glowBackdrop: {
    position: 'absolute',
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 32,
    elevation: 20,
  },
  bezelRing: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(245, 166, 35, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
    elevation: 16,
  },
  artworkInnerContainer: {
    overflow: 'hidden',
    backgroundColor: '#090D16',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  artworkImage: {
    width: '100%',
    height: '100%',
  },
  innerGlowRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#F5A623',
  },
  vignetteOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(245, 166, 35, 0.2)',
  },
});
