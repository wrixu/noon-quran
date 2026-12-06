import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Polygon, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

export default function SplashScreen() {
  const router = useRouter();
  const fadeAnim = useSharedValue(0);
  const scaleAnim = useSharedValue(0.9);
  const glowPulse = useSharedValue(1);

  useEffect(() => {
    fadeAnim.value = withTiming(1, { duration: 1000 });
    scaleAnim.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.back(1.5)) });

    glowPulse.value = withRepeat(
      withSequence(
        withTiming(1.25, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );

    // Auto navigate to home tabs after smooth splash introduction
    const timer = setTimeout(() => {
      router.replace('/(tabs)');
    }, 2400);

    return () => clearTimeout(timer);
  }, []);

  const animatedLogoStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ scale: scaleAnim.value }],
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowPulse.value }],
    opacity: 0.8,
  }));

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#0B101D', '#090D16']}
        style={StyleSheet.absoluteFillObject}
      />

      <Animated.View style={[styles.centerBox, animatedLogoStyle]}>
        {/* The "Noon" Logo with the Amber Play Dot */}
        <View style={styles.logoWrapper}>
          {/* Subtle soundwave ripple circles around the dot */}
          <Animated.View style={[styles.soundwaveRing, animatedGlowStyle]} />

          <Svg width={140} height={140} viewBox="0 0 140 140">
            <Defs>
              <SvgGradient id="amberGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#FFA726" />
                <Stop offset="1" stopColor="#FF5A00" />
              </SvgGradient>
            </Defs>

            {/* The Arabic Letter Noon (ن) Cup Body */}
            <Path
              d="M 25 55 
                 C 25 105, 115 105, 115 55
                 C 115 52, 107 52, 107 55
                 C 107 96, 33 96, 33 55
                 C 33 52, 25 52, 25 55 Z"
              fill="#F8FAFC"
            />

            {/* Soundwave ring around the dot */}
            <Circle
              cx={70}
              cy={46}
              r={18}
              stroke="rgba(245, 166, 35, 0.35)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              fill="none"
            />

            {/* The Dot: Glowing Amber Play Triangle */}
            <Polygon
              points="66,38 78,46 66,54"
              fill="url(#amberGrad)"
            />
          </Svg>
        </View>

        {/* Brand Name Typography */}
        <Text style={styles.appName}>نُـــون</Text>
        <Text style={styles.appTagline}>صوت السكينة والقرآن الكريم</Text>
      </Animated.View>

      {/* Manual Skip / Proceed Button */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.replace('/(tabs)')}
        style={styles.proceedBtn}
      >
        <Text style={styles.proceedText}>الدخول للتطبيق</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D16',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundwaveRing: {
    position: 'absolute',
    width: 60,
    height: 60,
    top: 16,
    borderRadius: 30,
    backgroundColor: 'rgba(245, 166, 35, 0.12)',
  },
  appName: {
    fontSize: 44,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    marginTop: 20,
    letterSpacing: 2,
  },
  appTagline: {
    fontSize: 15,
    fontFamily: 'Cairo_400Regular',
    color: '#94A3B8',
    marginTop: 6,
    letterSpacing: 0.5,
  },
  proceedBtn: {
    position: 'absolute',
    bottom: 50,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.5)',
  },
  proceedText: {
    fontSize: 14,
    fontFamily: 'Cairo_600SemiBold',
    color: '#F8FAFC',
  },
});
