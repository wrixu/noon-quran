import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { useAudioStore } from '../store/useAudioStore';
import { downloadService } from '../services/downloadService';
import { AmbientWaveCover } from '../components/AmbientWaveCover';
import { WaveformScrubber } from '../components/WaveformScrubber';
import { NeumorphicButton } from '../components/NeumorphicButton';
import { AyahDrawer } from '../components/AyahDrawer';
import { SleepTimerModal } from '../components/SleepTimerModal';
import { COLORS } from '../constants/theme';
import {
  ChevronDownIcon,
  EllipsisIcon,
  HeartIcon,
  SkipBackIcon,
  SkipForwardIcon,
  PlayIcon,
  PauseIcon,
  RepeatIcon,
  CrescentMoonIcon,
  ChevronUpIcon,
  LibraryIcon,
  CloudDoneIcon,
} from '../components/SvgIcons';

// Isolated progress scrubber wrapper so PlayerScreen doesn't re-render whole layout at 1Hz
const PlayerWaveformSection: React.FC = () => {
  const { positionMillis, durationMillis, seekTo } = useAudioStore(
    useShallow((s) => ({
      positionMillis: s.positionMillis,
      durationMillis: s.durationMillis,
      seekTo: s.seekTo,
    }))
  );

  return (
    <WaveformScrubber
      positionMillis={positionMillis}
      durationMillis={durationMillis}
      onSeek={seekTo}
      barCount={45}
      height={52}
    />
  );
};

export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    currentSurah,
    currentReciter,
    isPlaying,
    repeatMode,
    favorites,
    downloadedEntries,
    downloadProgress,
    playbackRate,
    sleepTimerMinutes,
    togglePlayPause,
    playNext,
    playPrevious,
    toggleFavorite,
    setRepeatMode,
    setPlaybackRate,
    downloadSurah,
  } = useAudioStore(
    useShallow((s) => ({
      currentSurah: s.currentSurah,
      currentReciter: s.currentReciter,
      isPlaying: s.isPlaying,
      repeatMode: s.repeatMode,
      favorites: s.favorites,
      downloadedEntries: s.downloadedEntries,
      downloadProgress: s.downloadProgress,
      playbackRate: s.playbackRate,
      sleepTimerMinutes: s.sleepTimerMinutes,
      togglePlayPause: s.togglePlayPause,
      playNext: s.playNext,
      playPrevious: s.playPrevious,
      toggleFavorite: s.toggleFavorite,
      setRepeatMode: s.setRepeatMode,
      setPlaybackRate: s.setPlaybackRate,
      downloadSurah: s.downloadSurah,
    }))
  );

  const [ayahDrawerVisible, setAyahDrawerVisible] = useState<boolean>(false);
  const [sleepTimerVisible, setSleepTimerVisible] = useState<boolean>(false);
  const [optionsVisible, setOptionsVisible] = useState<boolean>(false);

  if (!currentSurah) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>لم يتم اختيار سورة للتشغيل</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>العودة للرئيسية</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isFavorited = favorites.includes(currentSurah.id);
  const downloadKey = downloadService.getItemKey(currentSurah.number, currentReciter.id);
  const isDownloaded = downloadedEntries.some((e) => e.key === downloadKey);
  const downloadProgressPercent = (downloadProgress[downloadKey] || 0) * 100;
  const isDownloading = downloadProgressPercent > 0 && downloadProgressPercent < 100;

  const cycleRepeatMode = () => {
    if (repeatMode === 'off') setRepeatMode('one');
    else if (repeatMode === 'one') setRepeatMode('ab');
    else setRepeatMode('off');
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `استمع إلى ${currentSurah.name_arabic} بصوت ${currentReciter.name_arabic} عبر تطبيق نُون للقرآن الكريم`,
      });
    } catch (e) {
      console.warn(e);
    }
  };

  const repeatHint =
    repeatMode === 'one' ? 'تكرار السورة' : repeatMode === 'ab' ? 'تكرار الآية' : '';

  return (
    <View
      style={[
        styles.safeArea,
        {
          paddingTop: Math.max(insets.top, 18) + 4,
          paddingBottom: Math.max(insets.bottom, 16) + 8,
        },
      ]}
    >
      <LinearGradient
        colors={['#111827', '#0F172A', '#090D16']}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.screenWrapper}>
        {/* 1. TOP BAR */}
        <View style={styles.topBar}>
          <NeumorphicButton size={44} onPress={() => router.back()}>
            <ChevronDownIcon size={24} color="#F8FAFC" />
          </NeumorphicButton>

          <Text style={styles.topBarTitle}>يُشغَّل الآن</Text>

          <NeumorphicButton size={44} onPress={() => setOptionsVisible(true)}>
            <EllipsisIcon size={20} color="#F8FAFC" />
          </NeumorphicButton>
        </View>

        {/* 2. AMBIENT MOVING WAVE COVER ART (CENTERPIECE) */}
        <View style={styles.coverArtArea}>
          <AmbientWaveCover isPlaying={isPlaying} size={272} />
        </View>

        {/* 3. TRACK METADATA ROW */}
        <View style={styles.metadataContainer}>
          <View style={styles.favoriteCol}>
            <NeumorphicButton
              size={48}
              onPress={() => toggleFavorite(currentSurah.id)}
              active={isFavorited}
            >
              <HeartIcon size={22} active={isFavorited} />
            </NeumorphicButton>
          </View>

          <View style={styles.titleCol}>
            <Text style={styles.surahTitleArabic} numberOfLines={1}>
              {currentSurah.name_arabic}
            </Text>
            <Text style={styles.reciterNameText} numberOfLines={1}>
              {currentReciter.name_arabic}
            </Text>
            <Text style={styles.rewayaText}>
              {currentReciter.rewaya}
              {playbackRate !== 1.0 ? ` • ${playbackRate}x` : ''}
            </Text>
          </View>
        </View>

        {/* 4. INTERACTIVE SOUNDCLOUD-STYLE WAVEFORM TIMELINE */}
        <PlayerWaveformSection />

        {/* 5. TACTILE NEUMORPHIC TRANSPORT CONTROLS */}
        <View style={styles.transportContainer}>
          <View style={styles.repeatWrapper}>
            <NeumorphicButton
              size={46}
              onPress={cycleRepeatMode}
              active={repeatMode !== 'off'}
            >
              <RepeatIcon size={22} mode={repeatMode} />
            </NeumorphicButton>
            {repeatHint !== '' && (
              <Text style={styles.repeatHintText}>{repeatHint}</Text>
            )}
          </View>

          <NeumorphicButton size={52} onPress={playPrevious}>
            <SkipBackIcon size={24} color="#F8FAFC" />
          </NeumorphicButton>

          <NeumorphicButton size={76} isAmber={true} onPress={togglePlayPause}>
            {isPlaying ? (
              <PauseIcon size={34} color="#090D16" />
            ) : (
              <PlayIcon size={34} color="#090D16" />
            )}
          </NeumorphicButton>

          <NeumorphicButton size={52} onPress={playNext}>
            <SkipForwardIcon size={24} color="#F8FAFC" />
          </NeumorphicButton>

          <NeumorphicButton
            size={46}
            onPress={() => setSleepTimerVisible(true)}
            active={sleepTimerMinutes !== null}
          >
            <CrescentMoonIcon
              size={22}
              color={sleepTimerMinutes !== null ? COLORS.amberGlow : '#94A3B8'}
            />
          </NeumorphicButton>
        </View>

        {/* 6. LIVE AYAH DRAWER TRIGGER */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setAyahDrawerVisible(true)}
          style={styles.drawerPullPill}
        >
          <ChevronUpIcon size={18} color={COLORS.amberGlow} />
          <Text style={styles.drawerPullText}>عرض آيات السورة الكريمة</Text>
        </TouchableOpacity>
      </View>

      <AyahDrawer
        visible={ayahDrawerVisible}
        onClose={() => setAyahDrawerVisible(false)}
        surah={currentSurah}
      />

      <SleepTimerModal
        visible={sleepTimerVisible}
        onClose={() => setSleepTimerVisible(false)}
      />

      <Modal
        animationType="fade"
        transparent={true}
        visible={optionsVisible}
        onRequestClose={() => setOptionsVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setOptionsVisible(false)}
          style={styles.modalBackdrop}
        >
          <TouchableOpacity activeOpacity={1} style={styles.optionsCard}>
            <Text style={styles.optionsHeading}>خيارات التلاوة والاستماع</Text>

            <View style={styles.speedSection}>
              <Text style={styles.speedLabel}>سرعة التلاوة</Text>
              <View style={styles.speedPillsRow}>
                {[0.75, 1.0, 1.25, 1.5].map((rate) => {
                  const isSelected = playbackRate === rate;
                  return (
                    <TouchableOpacity
                      key={`speed-${rate}`}
                      onPress={() => setPlaybackRate(rate)}
                      style={[
                        styles.speedPill,
                        isSelected && styles.speedPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.speedPillText,
                          isSelected && styles.speedPillTextActive,
                        ]}
                      >
                        {rate}x
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <TouchableOpacity
              onPress={() => {
                if (!isDownloaded && !isDownloading) {
                  downloadSurah(currentSurah, currentReciter);
                }
              }}
              style={styles.optionItem}
            >
              <Text style={styles.optionLabel}>
                {isDownloaded
                  ? 'السورة محملة وجاهزة دون إنترنت'
                  : isDownloading
                  ? `جاري التحميل... ${Math.round(downloadProgressPercent)}%`
                  : 'تحميل السورة للتشغيل دون إنترنت'}
              </Text>
              <CloudDoneIcon
                size={22}
                color={isDownloaded ? COLORS.islamicGreen : COLORS.amberGlow}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setOptionsVisible(false);
                handleShare();
              }}
              style={styles.optionItem}
            >
              <Text style={styles.optionLabel}>مشاركة التلاوة</Text>
              <EllipsisIcon size={20} color="#F8FAFC" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setOptionsVisible(false);
                router.push('/(tabs)/search');
              }}
              style={styles.optionItem}
            >
              <Text style={styles.optionLabel}>تغيير القارئ</Text>
              <LibraryIcon size={20} color="#F8FAFC" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setOptionsVisible(false);
                setAyahDrawerVisible(true);
              }}
              style={styles.optionItem}
            >
              <Text style={styles.optionLabel}>قراءة المصحف الشريف المتزامن</Text>
              <ChevronUpIcon size={20} color={COLORS.amberGlow} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setOptionsVisible(false)}
              style={styles.closeOptionBtn}
            >
              <Text style={styles.closeOptionText}>إغلاق</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#090D16' },
  screenWrapper: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 6,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 4,
  },
  topBarTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_600SemiBold',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
  coverArtArea: { alignItems: 'center', justifyContent: 'center' },
  metadataContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
  },
  favoriteCol: { width: 50, alignItems: 'center' },
  titleCol: { flex: 1, alignItems: 'center' },
  surahTitleArabic: {
    fontSize: 28,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'center',
  },
  reciterNameText: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 2,
  },
  rewayaText: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 1,
  },
  transportContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginVertical: 4,
  },
  repeatWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatHintText: {
    position: 'absolute',
    bottom: -16,
    width: 68,
    textAlign: 'center',
    fontSize: 9,
    fontFamily: 'Cairo_700Bold',
    color: '#F5A623',
  },
  drawerPullPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.4)',
    marginTop: 6,
  },
  drawerPullText: { fontSize: 12, fontFamily: 'Cairo_600SemiBold', color: '#CBD5E1' },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#090D16',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Cairo_600SemiBold',
    color: '#94A3B8',
    marginBottom: 20,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    backgroundColor: '#1E293B',
  },
  backButtonText: { color: COLORS.amberGlow, fontFamily: 'Cairo_700Bold' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  optionsCard: {
    width: '100%',
    backgroundColor: '#1E293B',
    borderRadius: 24,
    borderWidth: 1.2,
    borderColor: 'rgba(51, 65, 85, 0.6)',
    padding: 20,
    gap: 12,
  },
  optionsHeading: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 8,
  },
  speedSection: {
    backgroundColor: '#162032',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.4)',
  },
  speedLabel: {
    fontSize: 13,
    fontFamily: 'Cairo_600SemiBold',
    color: '#94A3B8',
    textAlign: 'right',
    marginBottom: 8,
  },
  speedPillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  speedPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  speedPillActive: {
    backgroundColor: 'rgba(245, 166, 35, 0.15)',
    borderColor: '#F5A623',
  },
  speedPillText: {
    fontSize: 13,
    fontFamily: 'Cairo_600SemiBold',
    color: '#94A3B8',
  },
  speedPillTextActive: {
    color: '#F5A623',
  },
  optionItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#162032',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.4)',
  },
  optionLabel: { fontSize: 14, fontFamily: 'Cairo_600SemiBold', color: '#F8FAFC' },
  closeOptionBtn: {
    marginTop: 6,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#0F172A',
  },
  closeOptionText: { fontSize: 14, fontFamily: 'Cairo_600SemiBold', color: '#94A3B8' },
});
