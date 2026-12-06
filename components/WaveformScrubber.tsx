import React, { useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  GestureResponderEvent,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { DEFAULT_WAVEFORM_BARS } from '../constants/mockData';
import { COLORS } from '../constants/theme';

interface WaveformScrubberProps {
  positionMillis: number;
  durationMillis: number;
  onSeek: (positionMillis: number) => void;
  barCount?: number;
  height?: number;
}

export const WaveformScrubber: React.FC<WaveformScrubberProps> = ({
  positionMillis,
  durationMillis,
  onSeek,
  barCount = 45,
  height = 54,
}) => {
  const [dragProgress, setDragProgress] = useState<number | null>(null);
  const containerWidthRef = useRef<number>(0);
  const durationRef = useRef<number>(durationMillis);
  const barCountRef = useRef<number>(barCount);
  const onSeekRef = useRef(onSeek);
  const lastHapticBar = useRef<number>(-1);

  durationRef.current = durationMillis;
  barCountRef.current = barCount;
  onSeekRef.current = onSeek;

  const formatTime = (ms: number): string => {
    if (!ms || isNaN(ms) || ms < 0) return '00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');
    if (hours > 0) {
      return `${hours}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  };

  const currentFraction =
    dragProgress !== null
      ? dragProgress
      : durationMillis > 0
      ? Math.min(1, Math.max(0, positionMillis / durationMillis))
      : 0;

  const activeBarIndex = Math.floor(currentFraction * barCount);

  const calculateProgressFromX = (locationX: number) => {
    const w = containerWidthRef.current;
    if (w <= 0) return 0;
    const clampedX = Math.max(0, Math.min(w, locationX));
    return clampedX / w;
  };

  const triggerHapticIfNewBar = (progress: number) => {
    const barIdx = Math.floor(progress * barCountRef.current);
    if (barIdx !== lastHapticBar.current) {
      lastHapticBar.current = barIdx;
      try {
        Haptics.selectionAsync().catch(() => {});
      } catch {}
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt: GestureResponderEvent) => {
        const progress = calculateProgressFromX(evt.nativeEvent.locationX);
        setDragProgress(progress);
        triggerHapticIfNewBar(progress);
      },
      onPanResponderMove: (evt: GestureResponderEvent) => {
        if (containerWidthRef.current <= 0) return;
        const progress = calculateProgressFromX(evt.nativeEvent.locationX);
        setDragProgress(progress);
        triggerHapticIfNewBar(progress);
      },
      onPanResponderRelease: (evt: GestureResponderEvent) => {
        const progress = calculateProgressFromX(evt.nativeEvent.locationX);
        setDragProgress(null);
        lastHapticBar.current = -1;
        const dur = durationRef.current;
        if (dur > 0) {
          onSeekRef.current(progress * dur);
        }
      },
      onPanResponderTerminate: () => {
        setDragProgress(null);
        lastHapticBar.current = -1;
      },
    })
  ).current;

  const bars = useMemo(
    () =>
      Array.from({ length: barCount }, (_, index) => {
        const rawVal = DEFAULT_WAVEFORM_BARS[index % DEFAULT_WAVEFORM_BARS.length];
        return Math.max(0.18, Math.min(1.0, rawVal));
      }),
    [barCount]
  );

  return (
    <View style={styles.container}>
      {/* pointerEvents="box-only" ensures locationX on Android always stays relative to waveformArea */}
      <View
        pointerEvents="box-only"
        style={[styles.waveformArea, { height }]}
        onLayout={(e) => {
          containerWidthRef.current = e.nativeEvent.layout.width;
        }}
        {...panResponder.panHandlers}
      >
        {bars.map((barFactor, index) => {
          const isActive = index <= activeBarIndex;
          const barHeight = barFactor * height;

          return (
            <View key={`bar-${index}`} style={styles.barSlot}>
              <View
                style={[
                  styles.bar,
                  {
                    height: barHeight,
                    backgroundColor: isActive ? COLORS.amberGlow : COLORS.inactiveBar,
                    shadowColor: isActive ? COLORS.amberGlow : 'transparent',
                    shadowOpacity: isActive ? 0.75 : 0,
                    shadowRadius: isActive ? 6 : 0,
                    elevation: isActive ? 3 : 0,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>

      <View style={styles.timestampRow}>
        <Text style={styles.timeText}>
          {formatTime(
            dragProgress !== null ? dragProgress * durationMillis : positionMillis
          )}
        </Text>
        <Text style={styles.timeText}>{formatTime(durationMillis)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 24,
    marginVertical: 14,
  },
  waveformArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  barSlot: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 1,
  },
  bar: {
    width: 3.2,
    borderRadius: 3,
  },
  timestampRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 2,
  },
  timeText: {
    fontSize: 12,
    color: '#94A3B8',
    fontFamily: 'Cairo_600SemiBold',
    letterSpacing: 0.5,
  },
});
