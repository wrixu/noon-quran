import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { useAudioStore } from '../../store/useAudioStore';
import { RECITERS, ALL_SURAHS, Surah, Reciter } from '../../constants/mockData';
import { COLORS } from '../../constants/theme';
import { NeumorphicButton } from '../../components/NeumorphicButton';
import {
  ChevronRightIcon,
  PlayIcon,
  PauseIcon,
  SearchIcon,
  ArabicCalligraphyFallback,
} from '../../components/SvgIcons';

export default function ReciterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams();
  const [searchQuery, setSearchQuery] = useState<string>('');

  const { currentSurah, currentReciter, isPlaying, playSurah, togglePlayPause } =
    useAudioStore(
      useShallow((s) => ({
        currentSurah: s.currentSurah,
        currentReciter: s.currentReciter,
        isPlaying: s.isPlaying,
        playSurah: s.playSurah,
        togglePlayPause: s.togglePlayPause,
      }))
    );

  const reciter: Reciter =
    RECITERS.find((r) => r.id === id) || RECITERS[0];

  const availableSurahs = useMemo(() => {
    if (!reciter.available_surahs) return ALL_SURAHS;
    return ALL_SURAHS.filter((s) => reciter.available_surahs!.includes(s.number));
  }, [reciter.id]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return availableSurahs;
    return availableSurahs.filter(
      (s) =>
        s.name_arabic.includes(searchQuery.trim()) ||
        s.name_simple.toLowerCase().includes(q) ||
        s.number.toString() === searchQuery.trim()
    );
  }, [searchQuery, availableSurahs]);

  const handlePlaySurah = (surah: Surah) => {
    playSurah(surah, reciter);
    router.push('/player');
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) + 10 }]}>
      <LinearGradient
        colors={['#0F172A', '#0B101D', '#090D16']}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <NeumorphicButton size={42} onPress={() => router.back()}>
            <ChevronRightIcon size={22} color="#F8FAFC" />
          </NeumorphicButton>

          <Text style={styles.topBarTitle}>الملف التعريفي للقارئ</Text>

          <View style={{ width: 42 }} />
        </View>

        <View style={styles.heroBanner}>
          <LinearGradient
            colors={['#1E293B', '#111827', '#090D16']}
            style={styles.heroCard}
          >
            <View style={styles.avatarLarge}>
              <View style={styles.fallbackAbsolute}>
                <ArabicCalligraphyFallback size={88} initials={reciter.initials} />
              </View>
              <Image
                source={reciter.avatar}
                style={styles.avatarLargeImg}
                resizeMode="cover"
              />
            </View>

            <Text style={styles.reciterName}>{reciter.name_arabic}</Text>
            <Text style={styles.reciterSub}>{reciter.rewaya}</Text>
            <Text style={styles.reciterCount}>
              {reciter.count === 114 ? 'المصحف المرتل كاملاً' : 'تلاوات متوفرة متقنة'} • {reciter.count} سورة
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handlePlaySurah(availableSurahs[0] || ALL_SURAHS[0])}
              style={styles.playAllBtn}
            >
              <Text style={styles.playAllText}>بدء الاستماع من الفاتحة</Text>
              <PlayIcon size={18} color="#090D16" />
            </TouchableOpacity>
          </LinearGradient>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن اسم السورة أو رقمها..."
            placeholderTextColor="#64748B"
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign="right"
          />
          <SearchIcon size={20} color="#94A3B8" />
        </View>

        <View style={styles.surahSectionHeader}>
          <Text style={styles.surahCountText}>
            {filteredSurahs.length} سورة متاحة
          </Text>
          <Text style={styles.surahSectionTitle}>سور القرآن بصوت القارئ</Text>
        </View>

        <View style={styles.surahList}>
          {filteredSurahs.map((surah) => {
            const isCurrent =
              currentSurah?.id === surah.id && currentReciter.id === reciter.id;
            const isPlayingThis = isCurrent && isPlaying;

            return (
              <TouchableOpacity
                key={`reciter-surah-${surah.id}`}
                activeOpacity={0.75}
                onPress={() => handlePlaySurah(surah)}
                style={[
                  styles.surahRow,
                  isCurrent && styles.surahRowActive,
                ]}
              >
                <TouchableOpacity
                  onPress={() => {
                    if (isCurrent) togglePlayPause();
                    else handlePlaySurah(surah);
                  }}
                  style={[
                    styles.quickPlayBtn,
                    isPlayingThis && styles.quickPlayBtnActive,
                  ]}
                >
                  {isPlayingThis ? (
                    <PauseIcon size={16} color="#090D16" />
                  ) : (
                    <PlayIcon size={16} color="#94A3B8" />
                  )}
                </TouchableOpacity>

                <View style={styles.surahInfo}>
                  <Text
                    style={[
                      styles.surahName,
                      isCurrent && { color: COLORS.amberGlow },
                    ]}
                  >
                    {surah.name_arabic}
                  </Text>
                  <Text style={styles.surahMeta}>
                    {surah.revelation_arabic} • {surah.verses_count} آية
                  </Text>
                </View>

                <View style={styles.surahNumBadge}>
                  <Text style={styles.surahNumText}>{surah.number}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D16',
  },
  scrollContent: {
    paddingBottom: 160,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  topBarTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_600SemiBold',
    color: '#F8FAFC',
  },
  heroBanner: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  heroCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  avatarLarge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: '#F5A623',
    marginBottom: 14,
    backgroundColor: '#0F172A',
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  fallbackAbsolute: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLargeImg: {
    width: '100%',
    height: '100%',
  },
  reciterName: {
    fontSize: 19,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'center',
  },
  reciterSub: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    color: '#F5A623',
    marginTop: 2,
  },
  reciterCount: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#94A3B8',
    marginTop: 4,
  },
  playAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5A623',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 18,
    gap: 8,
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  playAllText: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#090D16',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
    marginRight: 10,
  },
  surahSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  surahSectionTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#CBD5E1',
  },
  surahCountText: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#64748B',
  },
  surahList: {
    paddingHorizontal: 20,
    gap: 8,
  },
  surahRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  surahRowActive: {
    borderColor: 'rgba(245, 166, 35, 0.4)',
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
  surahInfo: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 12,
  },
  surahName: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#F8FAFC',
  },
  surahMeta: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#94A3B8',
    marginTop: 2,
  },
  surahNumBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 166, 35, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  surahNumText: {
    color: '#F5A623',
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
  },
});
