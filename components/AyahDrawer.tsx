import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { AyahVerse } from '../services/quranApi';
import { COLORS } from '../constants/theme';
import { Surah } from '../constants/mockData';
import { useAudioStore } from '../store/useAudioStore';
import { CloseIcon, PlayIcon, PauseIcon } from './SvgIcons';

interface AyahDrawerProps {
  visible: boolean;
  onClose: () => void;
  surah: Surah | null;
}

const { height } = Dimensions.get('window');

export const AyahDrawer: React.FC<AyahDrawerProps> = ({
  visible,
  onClose,
  surah,
}) => {
  const {
    currentAyahNumber,
    seekToAyah,
    isPlaying,
    togglePlayPause,
    activeAyahs,
    isLoadingAyahs,
    loadAyahsForCurrentSurah,
  } = useAudioStore(
    useShallow((s) => ({
      currentAyahNumber: s.currentAyahNumber,
      seekToAyah: s.seekToAyah,
      isPlaying: s.isPlaying,
      togglePlayPause: s.togglePlayPause,
      activeAyahs: s.activeAyahs,
      isLoadingAyahs: s.isLoadingAyahs,
      loadAyahsForCurrentSurah: s.loadAyahsForCurrentSurah,
    }))
  );

  const flatListRef = useRef<FlatList<AyahVerse>>(null);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (visible && surah && (!activeAyahs || activeAyahs.length === 0) && !isLoadingAyahs) {
      loadAyahsForCurrentSurah();
    }
  }, [visible, surah?.id]);

  // Auto-scroll to active reciting Ayah (Spotify Lyrics / Karaoke Style)
  useEffect(() => {
    if (visible && autoScrollEnabled && activeAyahs.length > 0 && currentAyahNumber > 0) {
      const targetIndex = activeAyahs.findIndex((a) => a.verse_number === currentAyahNumber);
      if (targetIndex >= 0 && flatListRef.current) {
        try {
          flatListRef.current.scrollToIndex({
            index: targetIndex,
            animated: true,
            viewPosition: 0.35,
          });
        } catch {
          // Graceful fallback via onScrollToIndexFailed
        }
      }
    }
  }, [currentAyahNumber, visible, autoScrollEnabled, activeAyahs]);

  if (!surah) return null;

  const renderAyahItem = ({ item }: { item: AyahVerse }) => {
    const isActive = item.verse_number === currentAyahNumber;

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          setAutoScrollEnabled(true);
          seekToAyah(item.timestamp_from, item.verse_number);
        }}
        style={[
          styles.ayahCard,
          isActive && styles.ayahCardActive,
        ]}
      >
        <View style={styles.ayahMetaRow}>
          {isActive ? (
            <View style={styles.nowRecitingBadge}>
              <View style={styles.pulseDot} />
              <Text style={styles.nowRecitingText}>يُتلى الآن</Text>
            </View>
          ) : (
            <View style={styles.verseKeyBadge}>
              <Text style={styles.verseKeyText}>آية {item.verse_number}</Text>
            </View>
          )}

          <Text style={styles.tapToSeekHint}>
            {isActive ? 'اضغط لإعادة الآية' : 'اضغط للاستماع إليها'}
          </Text>
        </View>

        <Text
          style={[
            styles.mushafText,
            isActive ? styles.mushafTextActive : styles.mushafTextInactive,
          ]}
        >
          {item.text_uthmani}
          <Text style={[styles.verseNumberBracket, isActive && styles.verseNumberBracketActive]}>
            {` ﴿${item.verse_number}﴾ `}
          </Text>
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          <View style={styles.handleBar} />

          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={22} color="#94A3B8" />
            </TouchableOpacity>

            <View style={styles.titleCol}>
              <Text style={styles.headerTitle}>{surah.name_arabic}</Text>
              <Text style={styles.headerSubtitle}>
                تلاوة متزامنة بالرسم العثماني • {surah.verses_count} آية
              </Text>
            </View>

            <TouchableOpacity
              onPress={togglePlayPause}
              style={styles.headerPlayBtn}
            >
              {isPlaying ? (
                <PauseIcon size={16} color="#090D16" />
              ) : (
                <PlayIcon size={16} color="#090D16" />
              )}
            </TouchableOpacity>
          </View>

          {surah.number !== 9 && (
            <View style={styles.bismillahBox}>
              <Text style={styles.bismillahText}>
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </Text>
            </View>
          )}

          {isLoadingAyahs && activeAyahs.length === 0 ? (
            <View style={styles.loaderArea}>
              <ActivityIndicator size="large" color={COLORS.amberGlow} />
              <Text style={styles.loadingText}>جاري مزامنة الآيات الكريمة...</Text>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={activeAyahs}
              keyExtractor={(item) => `ayah-${item.id}-${item.verse_number}`}
              renderItem={renderAyahItem}
              extraData={currentAyahNumber}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              onScrollBeginDrag={() => setAutoScrollEnabled(false)}
              onScrollToIndexFailed={(info) => {
                setTimeout(() => {
                  flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                  });
                }, 200);
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    height: height * 0.88,
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(245, 166, 35, 0.25)',
    paddingTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 24,
  },
  handleBar: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#475569',
    alignSelf: 'center',
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#F5A623',
    marginTop: 1,
  },
  headerPlayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5A623',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 6,
  },
  bismillahBox: {
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  bismillahText: {
    fontSize: 22,
    fontFamily: 'HafsUthmanic',
    color: '#F5A623',
    textAlign: 'center',
  },
  loaderArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#94A3B8',
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 60,
  },
  ayahCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: 'rgba(30, 41, 59, 0.45)',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    opacity: 0.4,
  },
  ayahCardActive: {
    backgroundColor: 'rgba(245, 166, 35, 0.14)',
    borderColor: '#F5A623',
    transform: [{ scale: 1.02 }],
    opacity: 1.0,
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  ayahMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  nowRecitingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 166, 35, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 6,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F5A623',
  },
  nowRecitingText: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#F5A623',
  },
  verseKeyBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  verseKeyText: {
    fontSize: 11,
    fontFamily: 'Tajawal_500Medium',
    color: '#64748B',
  },
  tapToSeekHint: {
    fontSize: 11,
    fontFamily: 'Tajawal_400Regular',
    color: '#475569',
  },
  mushafText: {
    fontSize: 24,
    lineHeight: 46,
    fontFamily: 'HafsUthmanic',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  mushafTextActive: {
    color: '#F8FAFC',
  },
  mushafTextInactive: {
    color: '#94A3B8',
    opacity: 0.35,
  },
  verseNumberBracket: {
    fontSize: 20,
    color: '#64748B',
    fontFamily: 'HafsUthmanic',
  },
  verseNumberBracketActive: {
    color: '#F5A623',
  },
});
