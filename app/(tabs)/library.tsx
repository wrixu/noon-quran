import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { useAudioStore } from '../../store/useAudioStore';
import { useUpdateStore } from '../../store/useUpdateStore';
import { ALL_SURAHS, RECITERS, CURATED_PLAYLISTS } from '../../constants/mockData';
import { COLORS } from '../../constants/theme';
import {
  HeartIcon,
  PlayIcon,
  PauseIcon,
  ChevronLeftIcon,
  CloudDoneIcon,
  CrescentMoonIcon,
  GoldenSunIcon,
  PlaylistIcon,
  TrashIcon,
  DownloadUpdateIcon,
} from '../../components/SvgIcons';

type TabType = 'favorites' | 'playlists' | 'downloads';

export default function LibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>('favorites');

  const {
    favorites,
    downloadedEntries,
    currentSurah,
    currentReciter,
    isPlaying,
    playSurah,
    playPlaylist,
    togglePlayPause,
    toggleFavorite,
    deleteDownload,
    totalStorageMB,
    loadDownloads,
  } = useAudioStore(
    useShallow((s) => ({
      favorites: s.favorites,
      downloadedEntries: s.downloadedEntries,
      currentSurah: s.currentSurah,
      currentReciter: s.currentReciter,
      isPlaying: s.isPlaying,
      playSurah: s.playSurah,
      playPlaylist: s.playPlaylist,
      togglePlayPause: s.togglePlayPause,
      toggleFavorite: s.toggleFavorite,
      deleteDownload: s.deleteDownload,
      totalStorageMB: s.totalStorageMB,
      loadDownloads: s.loadDownloads,
    }))
  );

  const {
    currentVersionName,
    updateStatus,
    openUpdateModal,
    checkForUpdates,
  } = useUpdateStore(
    useShallow((s) => ({
      currentVersionName: s.currentVersionName,
      updateStatus: s.status,
      openUpdateModal: s.openUpdateModal,
      checkForUpdates: s.checkForUpdates,
    }))
  );

  const hasUpdate =
    updateStatus === 'available' ||
    updateStatus === 'ready-to-install' ||
    updateStatus === 'permission-required';

  useEffect(() => {
    loadDownloads();
  }, []);

  const favoriteSurahs = useMemo(
    () => ALL_SURAHS.filter((s) => favorites.includes(s.id)),
    [favorites]
  );

  const downloadedRows = useMemo(
    () =>
      downloadedEntries
        .map((entry) => {
          const surah = ALL_SURAHS.find((s) => s.number === entry.surahNumber);
          const reciter = RECITERS.find((r) => r.id === entry.reciterId);
          if (!surah || !reciter) return null;
          return {
            entry,
            surah,
            reciter,
            sizeMB: Math.max(0.1, Math.round((entry.sizeBytes / (1024 * 1024)) * 10) / 10),
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [downloadedEntries]
  );

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) + 14 }]}>
      <LinearGradient
        colors={['#0F172A', '#0B101D', '#090D16']}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.headerRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            openUpdateModal();
            checkForUpdates(false);
          }}
          style={[styles.updateChip, hasUpdate && styles.updateChipActive]}
        >
          <DownloadUpdateIcon
            size={15}
            color={hasUpdate ? '#090D16' : COLORS.amberGlow}
          />
          <Text
            style={[
              styles.updateChipText,
              hasUpdate && styles.updateChipTextActive,
            ]}
          >
            {hasUpdate ? 'تحديث متاح!' : `v${currentVersionName} • تحديث`}
          </Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>مكتبتي القرآنية</Text>
          <Text style={styles.subtitle}>سجلاتك وتلاواتك المحفوظة</Text>
        </View>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setActiveTab('downloads')}
          style={[styles.tabBtn, activeTab === 'downloads' && styles.tabBtnActive]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'downloads' && styles.tabTextActive,
            ]}
          >
            التحميلات ({downloadedRows.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('playlists')}
          style={[styles.tabBtn, activeTab === 'playlists' && styles.tabBtnActive]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'playlists' && styles.tabTextActive,
            ]}
          >
            قوائم التشغيل
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('favorites')}
          style={[styles.tabBtn, activeTab === 'favorites' && styles.tabBtnActive]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'favorites' && styles.tabTextActive,
            ]}
          >
            المفضلة ({favoriteSurahs.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollList}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'favorites' && (
          <View style={styles.listCol}>
            {favoriteSurahs.length === 0 ? (
              <View style={styles.emptyBox}>
                <HeartIcon size={48} active={false} color="#475569" />
                <Text style={styles.emptyTitle}>لا توجد سور في المفضلة بعد</Text>
                <Text style={styles.emptyDesc}>
                  اضغط على أيقونة القلب في المشغل لإضافة السور هنا
                </Text>
              </View>
            ) : (
              favoriteSurahs.map((surah) => {
                const isCurrent = currentSurah?.id === surah.id;
                const isPlayingThis = isCurrent && isPlaying;
                return (
                  <TouchableOpacity
                    key={`fav-${surah.id}`}
                    activeOpacity={0.75}
                    onPress={() => {
                      playSurah(surah);
                      router.push('/player');
                    }}
                    style={[styles.itemCard, isCurrent && styles.itemCardActive]}
                  >
                    <TouchableOpacity
                      onPress={() => toggleFavorite(surah.id)}
                      style={styles.heartBtn}
                    >
                      <HeartIcon size={20} active={true} color={COLORS.amberGlow} />
                    </TouchableOpacity>

                    <View style={styles.itemInfo}>
                      <Text style={styles.itemTitle}>{surah.name_arabic}</Text>
                      <Text style={styles.itemMeta}>
                        {surah.revelation_arabic} • {surah.verses_count} آية
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => {
                        if (isCurrent) togglePlayPause();
                        else playSurah(surah);
                      }}
                      style={[
                        styles.playIconBox,
                        isPlayingThis && styles.playIconBoxActive,
                      ]}
                    >
                      {isPlayingThis ? (
                        <PauseIcon size={16} color="#090D16" />
                      ) : (
                        <PlayIcon size={16} color="#94A3B8" />
                      )}
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        )}

        {activeTab === 'playlists' && (
          <View style={styles.listCol}>
            {CURATED_PLAYLISTS.map((pl) => (
              <TouchableOpacity
                key={`pl-${pl.id}`}
                activeOpacity={0.8}
                onPress={async () => {
                  await playPlaylist(pl.surahIds, pl.reciterId);
                  router.push('/player');
                }}
                style={styles.playlistCard}
              >
                <ChevronLeftIcon size={20} color="#64748B" />
                <View style={styles.plInfo}>
                  <Text style={styles.itemTitle}>{pl.title}</Text>
                  <Text style={styles.itemMeta}>
                    {pl.subtitle} ({pl.surahIds.length} سور)
                  </Text>
                </View>
                <View style={styles.plIconBox}>
                  {pl.type === 'night' ? (
                    <CrescentMoonIcon size={22} color={COLORS.amberGlow} />
                  ) : pl.type === 'morning' ? (
                    <GoldenSunIcon size={22} />
                  ) : (
                    <PlaylistIcon size={22} color={COLORS.amberGlow} />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {activeTab === 'downloads' && (
          <View style={styles.listCol}>
            <View style={styles.storageCard}>
              <View style={styles.storageTextGroup}>
                <Text style={styles.storageTitle}>إدارة التحميلات والمساحة</Text>
                <Text style={styles.storageSub}>
                  {downloadedRows.length} تلاوات محملة • {totalStorageMB} MB مستخدمة
                </Text>
              </View>
              <CloudDoneIcon size={28} color={COLORS.islamicGreen} />
            </View>

            {downloadedRows.length === 0 ? (
              <View style={styles.emptyBox}>
                <CloudDoneIcon size={48} color="#475569" />
                <Text style={styles.emptyTitle}>لا توجد سور محملة بعد</Text>
                <Text style={styles.emptyDesc}>
                  افتح أي سورة واضغط على خيارات لتحميلها والاستماع دون اتصال
                </Text>
              </View>
            ) : (
              downloadedRows.map(({ entry, surah, reciter, sizeMB }) => {
                const isCurrent =
                  currentSurah?.id === surah.id && currentReciter.id === reciter.id;
                const isPlayingThis = isCurrent && isPlaying;

                return (
                  <TouchableOpacity
                    key={`down-${entry.key}`}
                    activeOpacity={0.75}
                    onPress={() => {
                      playSurah(surah, reciter);
                      router.push('/player');
                    }}
                    style={[styles.itemCard, isCurrent && styles.itemCardActive]}
                  >
                    <TouchableOpacity
                      onPress={() => deleteDownload(surah.number, reciter.id)}
                      style={styles.deleteBtn}
                    >
                      <TrashIcon size={18} color="#EF4444" />
                    </TouchableOpacity>

                    <View style={styles.itemInfo}>
                      <Text style={styles.itemTitle}>{surah.name_arabic}</Text>
                      <Text style={styles.itemMeta} numberOfLines={1}>
                        {reciter.name_arabic} • {sizeMB} MB
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => {
                        if (isCurrent) togglePlayPause();
                        else playSurah(surah, reciter);
                      }}
                      style={[
                        styles.playIconBox,
                        isPlayingThis && styles.playIconBoxActive,
                      ]}
                    >
                      {isPlayingThis ? (
                        <PauseIcon size={16} color="#090D16" />
                      ) : (
                        <PlayIcon size={16} color="#94A3B8" />
                      )}
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })
            )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  header: {
    alignItems: 'flex-end',
  },
  updateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: 'rgba(245, 166, 35, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  updateChipActive: {
    backgroundColor: '#F5A623',
    borderColor: '#F5A623',
  },
  updateChipText: {
    fontSize: 12,
    fontFamily: 'Cairo_600SemiBold',
    color: '#F5A623',
  },
  updateChipTextActive: {
    color: '#090D16',
    fontFamily: 'Cairo_700Bold',
  },
  title: {
    fontSize: 24,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Tajawal_400Regular',
    color: '#94A3B8',
    marginTop: 2,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: '#0F172A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  tabText: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    color: '#94A3B8',
  },
  tabTextActive: {
    color: '#F5A623',
    fontFamily: 'Cairo_700Bold',
  },
  scrollList: {
    paddingHorizontal: 16,
    paddingBottom: 190,
  },
  listCol: {
    gap: 10,
  },
  storageCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    marginBottom: 6,
  },
  storageTextGroup: {
    alignItems: 'flex-end',
  },
  storageTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
  },
  storageSub: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#10B981',
    marginTop: 2,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  itemCardActive: {
    borderColor: 'rgba(245, 166, 35, 0.4)',
    backgroundColor: 'rgba(30, 41, 59, 0.95)',
  },
  heartBtn: {
    padding: 6,
  },
  deleteBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  itemInfo: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    color: '#F8FAFC',
  },
  itemMeta: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#94A3B8',
    marginTop: 2,
  },
  playIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconBoxActive: {
    backgroundColor: '#F5A623',
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#94A3B8',
    marginTop: 14,
  },
  emptyDesc: {
    fontSize: 13,
    fontFamily: 'Tajawal_400Regular',
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  playlistCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  plInfo: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 14,
  },
  plIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(245, 166, 35, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
