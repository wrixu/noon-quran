import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { ALL_SURAHS, RECITERS } from '../../constants/mockData';
import { useAudioStore } from '../../store/useAudioStore';
import { COLORS } from '../../constants/theme';
import {
  SearchIcon,
  ChevronLeftIcon,
  PlayIcon,
  ArabicCalligraphyFallback,
} from '../../components/SvgIcons';

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'surahs' | 'reciters'>('all');

  const { playSurah, setReciter, currentReciter, currentSurah } = useAudioStore(
    useShallow((s) => ({
      playSurah: s.playSurah,
      setReciter: s.setReciter,
      currentReciter: s.currentReciter,
      currentSurah: s.currentSurah,
    }))
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSurahs = useMemo(
    () =>
      ALL_SURAHS.filter(
        (s) =>
          !normalizedQuery ||
          s.name_arabic.includes(query.trim()) ||
          s.name_simple.toLowerCase().includes(normalizedQuery) ||
          s.name_english.toLowerCase().includes(normalizedQuery) ||
          s.number.toString() === query.trim()
      ),
    [query, normalizedQuery]
  );

  const filteredReciters = useMemo(
    () =>
      RECITERS.filter(
        (r) =>
          !normalizedQuery ||
          r.name_arabic.includes(query.trim()) ||
          r.name_english.toLowerCase().includes(normalizedQuery)
      ),
    [query, normalizedQuery]
  );

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) + 14 }]}>
      <LinearGradient
        colors={['#0F172A', '#0B101D', '#090D16']}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.header}>
        <Text style={styles.title}>البحث والاستكشاف</Text>
      </View>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          placeholder="ابحث عن سورة، قارئ، أو رقم..."
          placeholderTextColor="#64748B"
          value={query}
          onChangeText={setQuery}
          textAlign="right"
        />
        <SearchIcon size={20} color="#94A3B8" />
      </View>

      <View style={styles.filterRow}>
        {(['all', 'surahs', 'reciters'] as const).map((type) => {
          const labels = { all: 'الكل', surahs: 'السور (114)', reciters: 'القُراء' };
          const active = filterType === type;
          return (
            <TouchableOpacity
              key={type}
              onPress={() => setFilterType(type)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {labels[type]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.resultsList}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {(filterType === 'all' || filterType === 'reciters') && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>القُراء ({filteredReciters.length})</Text>
            {filteredReciters.map((r) => (
              <TouchableOpacity
                key={`rec-${r.id}`}
                activeOpacity={0.75}
                onPress={() => {
                  setReciter(r);
                  router.push(`/reciter/${r.id}`);
                }}
                style={styles.reciterRow}
              >
                <ChevronLeftIcon size={18} color="#64748B" />
                <View style={styles.textCol}>
                  <Text style={styles.itemName}>{r.name_arabic}</Text>
                  <Text style={styles.itemSub}>
                    {r.rewaya} • {r.count} سورة
                  </Text>
                </View>
                <View style={styles.avatarMini}>
                  <View style={styles.fallbackMini}>
                    <ArabicCalligraphyFallback size={40} initials={r.initials} />
                  </View>
                  <Image
                    source={r.avatar}
                    style={styles.avatarMiniImg}
                    resizeMode="cover"
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {(filterType === 'all' || filterType === 'surahs') && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>السور الكريمة ({filteredSurahs.length})</Text>
            {filteredSurahs.map((s) => {
              const isCurrent = currentSurah?.id === s.id;
              return (
                <TouchableOpacity
                  key={`sur-${s.id}`}
                  activeOpacity={0.75}
                  onPress={() => {
                    playSurah(s, currentReciter);
                    router.push('/player');
                  }}
                  style={[styles.surahRow, isCurrent && styles.surahRowActive]}
                >
                  <View style={styles.playMiniBtn}>
                    <PlayIcon size={14} color={isCurrent ? COLORS.amberGlow : '#CBD5E1'} />
                  </View>
                  <View style={styles.textCol}>
                    <Text
                      style={[
                        styles.itemName,
                        isCurrent && { color: COLORS.amberGlow },
                      ]}
                    >
                      {s.name_arabic}
                    </Text>
                    <Text style={styles.itemSub}>
                      {s.revelation_arabic} • {s.verses_count} آية
                    </Text>
                  </View>
                  <View style={styles.numBadge}>
                    <Text style={styles.numText}>{s.number}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D16',
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 14,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 24,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 14,
  },
  input: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
    marginRight: 10,
  },
  filterRow: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  filterChipActive: {
    backgroundColor: 'rgba(245, 166, 35, 0.15)',
    borderColor: '#F5A623',
  },
  filterText: {
    color: '#94A3B8',
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
  },
  filterTextActive: {
    color: '#F5A623',
    fontFamily: 'Cairo_700Bold',
  },
  resultsList: {
    paddingHorizontal: 16,
    paddingBottom: 190,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#CBD5E1',
    textAlign: 'right',
    marginBottom: 10,
  },
  reciterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  surahRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  surahRowActive: {
    borderColor: 'rgba(245, 166, 35, 0.4)',
  },
  textCol: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 12,
  },
  itemName: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#F8FAFC',
  },
  itemSub: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#94A3B8',
    marginTop: 2,
  },
  avatarMini: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#F5A623',
    backgroundColor: '#0F172A',
  },
  fallbackMini: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMiniImg: {
    width: '100%',
    height: '100%',
  },
  playMiniBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 166, 35, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: {
    color: '#F5A623',
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
  },
});
