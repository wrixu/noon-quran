import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { FlashList } from '@shopify/flash-list';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { useAudioStore } from '../../store/useAudioStore';
import { useUpdateStore } from '../../store/useUpdateStore';
import {
  ALL_SURAHS,
  RECITERS,
  MOOD_MIXES,
  Surah,
  Reciter,
  MoodMix,
} from '../../constants/mockData';
import { QuranApiService } from '../../services/quranApi';
import { COLORS } from '../../constants/theme';
import {
  SearchIcon,
  PlayIcon,
  PauseIcon,
  SunIcon,
  MoonIcon,
  DownloadUpdateIcon,
  ArabicCalligraphyFallback,
} from '../../components/SvgIcons';

// Isolated dynamic progress bar inside Continue Listening card (avoids re-rendering Home at 1Hz)
const ContinueProgressBar: React.FC = () => {
  const { positionMillis, durationMillis } = useAudioStore(
    useShallow((s) => ({
      positionMillis: s.positionMillis,
      durationMillis: s.durationMillis,
    }))
  );

  const percent =
    durationMillis > 0
      ? Math.min(100, Math.max(4, (positionMillis / durationMillis) * 100))
      : 4;

  return (
    <View style={styles.continueProgressTrack}>
      <View style={[styles.continueProgressLine, { width: `${percent}%` }]} />
    </View>
  );
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    currentSurah,
    currentReciter,
    isPlaying,
    playSurah,
    togglePlayPause,
    setReciter,
    setQueue,
    loadDownloads,
  } = useAudioStore(
    useShallow((s) => ({
      currentSurah: s.currentSurah,
      currentReciter: s.currentReciter,
      isPlaying: s.isPlaying,
      playSurah: s.playSurah,
      togglePlayPause: s.togglePlayPause,
      setReciter: s.setReciter,
      setQueue: s.setQueue,
      loadDownloads: s.loadDownloads,
    }))
  );

  const { updateStatus, openUpdateModal } = useUpdateStore(
    useShallow((s) => ({
      updateStatus: s.status,
      openUpdateModal: s.openUpdateModal,
    }))
  );
  const hasPendingUpdate =
    updateStatus === 'available' ||
    updateStatus === 'ready-to-install' ||
    updateStatus === 'permission-required';

  const [surahs, setSurahs] = useState<Surah[]>(ALL_SURAHS);
  const [reciters] = useState<Reciter[]>(RECITERS);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  useEffect(() => {
    loadData();
    loadDownloads();
  }, []);

  const loadData = async () => {
    try {
      const liveSurahs = await QuranApiService.getSurahs();
      if (liveSurahs && liveSurahs.length > 0) {
        setSurahs(liveSurahs);
        setQueue(liveSurahs);
      }
    } catch {
      console.warn('Using offline 114-Surah dataset');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours >= 5 && hours < 12) return 'صباح النور والسكينة';
    if (hours >= 12 && hours < 17) return 'طاب يومك بذكر الله';
    return 'مساء السكينة والطمأنينة';
  };

  const handleMoodSelect = (mood: MoodMix) => {
    const targetSurah = surahs.find((s) => s.id === mood.surah_id) || surahs[0];
    const targetReciter =
      reciters.find((r) => r.id === mood.reciter_id) || currentReciter;
    playSurah(targetSurah, targetReciter);
    router.push('/player');
  };

  const renderSurahItem = useCallback(
    ({ item: surah }: { item: Surah }) => {
      const isCurrent = currentSurah?.id === surah.id;
      const isPlayingThis = isCurrent && isPlaying;

      return (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            playSurah(surah);
            router.push('/player');
          }}
          style={[styles.surahRow, isCurrent && styles.surahRowCurrent]}
        >
          <TouchableOpacity
            onPress={() => {
              if (isCurrent) {
                togglePlayPause();
              } else {
                playSurah(surah);
              }
            }}
            style={[styles.quickPlayBtn, isPlayingThis && styles.quickPlayBtnActive]}
          >
            {isPlayingThis ? (
              <PauseIcon size={14} color="#090D16" />
            ) : (
              <PlayIcon size={14} color={isCurrent ? '#F5A623' : '#94A3B8'} />
            )}
          </TouchableOpacity>

          <View style={styles.surahInfoCol}>
            <Text
              style={[
                styles.surahArabicName,
                isCurrent && { color: COLORS.amberGlow },
              ]}
            >
              {surah.name_arabic}
            </Text>
            <Text style={styles.surahMetaText}>
              {surah.revelation_arabic} • {surah.verses_count} آية
            </Text>
          </View>

          <View style={styles.numberBadge}>
            <Text style={styles.numberBadgeText}>{surah.number}</Text>
          </View>
        </TouchableOpacity>
      );
    },
    [currentSurah?.id, isPlaying]
  );

  const renderListHeader = () => (
    <View>
      {/* Top Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.headerActionsGroup}>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/search')}
            activeOpacity={0.8}
            style={styles.iconCircleBtn}
          >
            <SearchIcon size={20} color="#F8FAFC" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={openUpdateModal}
            activeOpacity={0.8}
            style={styles.iconCircleBtn}
          >
            <DownloadUpdateIcon
              size={19}
              color={hasPendingUpdate ? '#F5A623' : '#94A3B8'}
            />
            {hasPendingUpdate && <View style={styles.updateAlertDot} />}
          </TouchableOpacity>
        </View>

        <View style={styles.headerTextGroup}>
          <View style={styles.logoRow}>
            <Text style={styles.logoText}>نُـــون</Text>
            <Image
              source={require('../../assets/noon_logo.png')}
              style={styles.logoBadgeImg}
              resizeMode="cover"
            />
          </View>
          <Text style={styles.greetingText}>{getGreeting()}</Text>
        </View>
      </View>

      {/* Continue Listening Card */}
      {currentSurah && (
        <View style={styles.continueCardContainer}>
          <LinearGradient
            colors={['#1E293B', '#162235']}
            style={styles.continueCard}
          >
            <View style={styles.continueCardContent}>
              <TouchableOpacity
                onPress={togglePlayPause}
                activeOpacity={0.8}
                style={styles.continuePlayBtn}
              >
                {isPlaying ? (
                  <PauseIcon size={26} color="#090D16" />
                ) : (
                  <PlayIcon size={26} color="#090D16" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/player')}
                style={styles.continueTextCol}
              >
                <Text style={styles.continueSurahName}>
                  {currentSurah.name_arabic}
                </Text>
                <Text style={styles.continueReciterName} numberOfLines={1}>
                  {currentReciter.name_arabic} • {currentReciter.rewaya}
                </Text>
              </TouchableOpacity>

              <View style={styles.miniWaveVisual}>
                {[12, 18, 10, 24, 15, 20, 14, 22].map((h, i) => (
                  <View
                    key={`cw-${i}`}
                    style={[
                      styles.continueWaveBar,
                      {
                        height: h,
                        backgroundColor: isPlaying
                          ? COLORS.amberGlow
                          : '#475569',
                      },
                    ]}
                  />
                ))}
              </View>
            </View>
            <ContinueProgressBar />
          </LinearGradient>
        </View>
      )}

      {/* Section: Mood & Time Mixes */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>تلاوات تناسب وقتك</Text>
        <Text style={styles.sectionSubtitle}>مختارات هادئة للسكينة والتدبر</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
      >
        {MOOD_MIXES.map((mix) => (
          <TouchableOpacity
            key={mix.id}
            activeOpacity={0.88}
            onPress={() => handleMoodSelect(mix)}
            style={styles.moodCardWrapper}
          >
            <LinearGradient colors={mix.gradient} style={styles.moodCard}>
              <View style={styles.cardWaveSvgContainer}>
                <Svg width="180" height="90" viewBox="0 0 180 90">
                  <Path
                    d="M 0 50 Q 45 25, 90 55 T 180 40 L 180 90 L 0 90 Z"
                    fill={
                      mix.type === 'morning'
                        ? 'rgba(245, 166, 35, 0.15)'
                        : 'rgba(129, 140, 248, 0.15)'
                    }
                  />
                  <Path
                    d="M 0 65 Q 50 45, 100 68 T 180 60 L 180 90 L 0 90 Z"
                    fill={
                      mix.type === 'morning'
                        ? 'rgba(217, 119, 6, 0.2)'
                        : 'rgba(99, 102, 241, 0.2)'
                    }
                  />
                </Svg>
              </View>

              <View style={styles.moodIconTopLeft}>
                {mix.type === 'morning' ? (
                  <SunIcon size={28} color="#F5A623" />
                ) : mix.type === 'night' ? (
                  <MoonIcon size={28} color="#F5A623" />
                ) : (
                  <SunIcon size={28} color="#10B981" />
                )}
              </View>

              <View style={styles.moodCardContent}>
                <Text style={styles.moodTitle}>{mix.title}</Text>
                <Text style={styles.moodSub} numberOfLines={2}>
                  {mix.subtitle}
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Section: Featured Reciters */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>كبار القُراء</Text>
        <Text style={styles.sectionSubtitle}>أعذب الأصوات بتلاوات متقنة</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
      >
        {reciters.map((reciter) => {
          const isSelected = currentReciter.id === reciter.id;

          return (
            <TouchableOpacity
              key={reciter.id}
              activeOpacity={0.8}
              onPress={() => {
                setReciter(reciter);
                router.push(`/reciter/${reciter.id}`);
              }}
              style={styles.reciterItem}
            >
              <View
                style={[
                  styles.reciterAvatarWrapper,
                  isSelected && styles.reciterAvatarSelected,
                ]}
              >
                <View style={styles.fallbackAbsolute}>
                  <ArabicCalligraphyFallback size={66} initials={reciter.initials} />
                </View>
                <Image
                  source={reciter.avatar}
                  style={styles.reciterImage}
                  resizeMode="cover"
                />
              </View>

              <Text
                style={[
                  styles.reciterNameText,
                  isSelected && { color: COLORS.amberGlow },
                ]}
                numberOfLines={2}
              >
                {reciter.name_arabic}
              </Text>
              <Text style={styles.reciterRewayaText} numberOfLines={1}>
                {reciter.rewaya}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Section Header: Surahs */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>سور القرآن الكريم</Text>
        <Text style={styles.sectionSubtitle}>{surahs.length} سورة مرتلة بالكامل</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#0B101D', '#090D16']}
        style={StyleSheet.absoluteFillObject}
      />

      <FlashList
        data={surahs}
        keyExtractor={(item) => `surah-${item.id}`}
        renderItem={renderSurahItem}
        extraData={{ currentSurahId: currentSurah?.id, isPlaying }}
        estimatedItemSize={68}
        ListHeaderComponent={renderListHeader}
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 20) + 14,
          paddingBottom: 190,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.amberGlow}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D16',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  updateAlertDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F5A623',
    borderWidth: 1.5,
    borderColor: '#1E293B',
  },
  iconCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  headerTextGroup: {
    alignItems: 'flex-end',
  },
  logoRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: 24,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
  },
  logoBadgeImg: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  greetingText: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    color: '#94A3B8',
    marginTop: -2,
  },
  continueCardContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  continueCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(245, 166, 35, 0.25)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  continueCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  continuePlayBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F5A623',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  },
  continueTextCol: {
    flex: 1,
    alignItems: 'flex-end',
  },
  continueSurahName: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'right',
  },
  continueReciterName: {
    fontSize: 12,
    fontFamily: 'Tajawal_500Medium',
    color: '#94A3B8',
    textAlign: 'right',
    marginTop: 2,
  },
  miniWaveVisual: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2.5,
  },
  continueWaveBar: {
    width: 3,
    borderRadius: 2,
  },
  continueProgressTrack: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  continueProgressLine: {
    height: '100%',
    backgroundColor: '#F5A623',
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
    marginTop: 10,
    alignItems: 'flex-end',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'right',
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#64748B',
    textAlign: 'right',
    marginTop: 2,
  },
  horizontalList: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 8,
  },
  moodCardWrapper: {
    width: 190,
    height: 120,
    borderRadius: 18,
    overflow: 'hidden',
  },
  moodCard: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardWaveSvgContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  moodIconTopLeft: {
    alignSelf: 'flex-start',
  },
  moodCardContent: {
    alignItems: 'flex-end',
  },
  moodTitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'right',
  },
  moodSub: {
    fontSize: 11,
    fontFamily: 'Tajawal_400Regular',
    color: '#CBD5E1',
    textAlign: 'right',
    marginTop: 3,
  },
  reciterItem: {
    alignItems: 'center',
    width: 96,
    marginBottom: 16,
  },
  reciterAvatarWrapper: {
    width: 66,
    height: 66,
    borderRadius: 33,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#F5A623',
    marginBottom: 8,
    backgroundColor: '#1E293B',
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 6,
  },
  reciterAvatarSelected: {
    borderColor: '#FF5A00',
    borderWidth: 2.5,
  },
  fallbackAbsolute: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reciterImage: {
    width: '100%',
    height: '100%',
  },
  reciterNameText: {
    fontSize: 12,
    fontFamily: 'Cairo_600SemiBold',
    color: '#F8FAFC',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 2,
  },
  reciterRewayaText: {
    fontSize: 10,
    fontFamily: 'Tajawal_400Regular',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 2,
  },
  surahRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.4)',
  },
  surahRowCurrent: {
    borderColor: 'rgba(245, 166, 35, 0.5)',
    backgroundColor: 'rgba(30, 41, 59, 0.95)',
  },
  quickPlayBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickPlayBtnActive: {
    backgroundColor: '#F5A623',
  },
  surahInfoCol: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 14,
  },
  surahArabicName: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'right',
  },
  surahMetaText: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#94A3B8',
    textAlign: 'right',
    marginTop: 2,
  },
  numberBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(245, 166, 35, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberBadgeText: {
    color: '#F5A623',
    fontFamily: 'Cairo_700Bold',
    fontSize: 12,
  },
});
