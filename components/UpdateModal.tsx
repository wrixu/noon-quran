import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  TextInput,
  AppState,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useShallow } from 'zustand/react/shallow';
import { useUpdateStore } from '../store/useUpdateStore';
import { COLORS } from '../constants/theme';
import {
  CloseIcon,
  DownloadUpdateIcon,
  RefreshIcon,
  ShieldCheckIcon,
} from './SvgIcons';

export const UpdateModal: React.FC = () => {
  const {
    modalVisible,
    status,
    currentVersionName,
    currentVersionCode,
    availableRelease,
    downloadProgress,
    downloadedMB,
    totalMB,
    errorMessage,
    githubRepo,
    manifestUrl,
    setUpdateSources,
    checkForUpdates,
    startDownloadAndInstall,
    cancelDownload,
    openPermissionSettings,
    retryInstallAfterPermission,
    skipCurrentVersion,
    closeUpdateModal,
  } = useUpdateStore(
    useShallow((s) => ({
      modalVisible: s.modalVisible,
      status: s.status,
      currentVersionName: s.currentVersionName,
      currentVersionCode: s.currentVersionCode,
      availableRelease: s.availableRelease,
      downloadProgress: s.downloadProgress,
      downloadedMB: s.downloadedMB,
      totalMB: s.totalMB,
      errorMessage: s.errorMessage,
      githubRepo: s.githubRepo,
      manifestUrl: s.manifestUrl,
      setUpdateSources: s.setUpdateSources,
      checkForUpdates: s.checkForUpdates,
      startDownloadAndInstall: s.startDownloadAndInstall,
      cancelDownload: s.cancelDownload,
      openPermissionSettings: s.openPermissionSettings,
      retryInstallAfterPermission: s.retryInstallAfterPermission,
      skipCurrentVersion: s.skipCurrentVersion,
      closeUpdateModal: s.closeUpdateModal,
    }))
  );

  const [showSourceEditor, setShowSourceEditor] = useState(false);
  const [repoInput, setRepoInput] = useState(githubRepo);
  const [manifestInput, setManifestInput] = useState(manifestUrl);

  useEffect(() => {
    setRepoInput(githubRepo);
    setManifestInput(manifestUrl);
  }, [githubRepo, manifestUrl, modalVisible]);

  // Automatically resume APK installation when returning from Android's "Allow unknown apps" settings
  useEffect(() => {
    if (!modalVisible || status !== 'permission-required') return;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        retryInstallAfterPermission();
      }
    });
    return () => sub.remove();
  }, [modalVisible, status]);

  const hasConfiguredSource = Boolean(githubRepo.trim() || manifestUrl.trim());
  const progressPercent = Math.round(downloadProgress * 100);

  const handleSaveAndCheck = async () => {
    setUpdateSources(repoInput, manifestInput);
    setShowSourceEditor(false);
    await checkForUpdates(false);
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={modalVisible}
      onRequestClose={closeUpdateModal}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Header Row */}
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={closeUpdateModal} style={styles.closeBtn}>
              <CloseIcon size={20} color="#94A3B8" />
            </TouchableOpacity>
            <View style={styles.headerTitleGroup}>
              <Text style={styles.headerTitle}>مركز التحديثات</Text>
              <Text style={styles.versionSubtitle}>
                الإصدار الحالي: v{currentVersionName} ({currentVersionCode})
              </Text>
            </View>
            <View style={styles.badgeIcon}>
              {status === 'up-to-date' ? (
                <ShieldCheckIcon size={24} color="#10B981" />
              ) : (
                <DownloadUpdateIcon size={24} color={COLORS.amberGlow} />
              )}
            </View>
          </View>

          {/* Checking State */}
          {status === 'checking' && (
            <View style={styles.centerStateBox}>
              <ActivityIndicator size="large" color={COLORS.amberGlow} />
              <Text style={styles.stateTitle}>جاري التحقق من التحديثات...</Text>
              <Text style={styles.stateSub}>يتم فحص أحدث إصدار متاح لتطبيق نُون</Text>
            </View>
          )}

          {/* Update Available / Ready / Permission / Error / Downloading */}
          {availableRelease &&
            (status === 'available' ||
              status === 'downloading' ||
              status === 'ready-to-install' ||
              status === 'permission-required' ||
              status === 'installing') && (
              <View style={styles.releaseBox}>
                <View style={styles.versionCompareRow}>
                  <View style={styles.newVersionPill}>
                    <Text style={styles.newVersionText}>
                      v{availableRelease.versionName}
                    </Text>
                  </View>
                  <Text style={styles.arrowText}>←</Text>
                  <View style={styles.oldVersionPill}>
                    <Text style={styles.oldVersionText}>v{currentVersionName}</Text>
                  </View>
                </View>

                {totalMB > 0 || availableRelease.sizeBytes ? (
                  <Text style={styles.sizeHint}>
                    حجم التحديث:{' '}
                    {totalMB > 0
                      ? `${totalMB} MB`
                      : `${(availableRelease.sizeBytes! / (1024 * 1024)).toFixed(1)} MB`}
                  </Text>
                ) : null}

                <ScrollView style={styles.notesBox} showsVerticalScrollIndicator={false}>
                  <Text style={styles.notesLabel}>ما الجديد في هذا الإصدار:</Text>
                  <Text style={styles.notesBody}>{availableRelease.releaseNotes}</Text>
                </ScrollView>

                {status === 'downloading' && (
                  <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                      <Text style={styles.progressStats}>
                        {downloadedMB} MB {totalMB > 0 ? `/ ${totalMB} MB` : ''}
                      </Text>
                      <Text style={styles.progressPct}>{progressPercent}%</Text>
                    </View>
                    <View style={styles.progressTrack}>
                      <View
                        style={[styles.progressFill, { width: `${progressPercent}%` }]}
                      />
                    </View>
                    <TouchableOpacity onPress={cancelDownload} style={styles.secondaryBtn}>
                      <Text style={styles.secondaryBtnText}>إلغاء التحميل</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {status === 'permission-required' && (
                  <View style={styles.permissionCard}>
                    <Text style={styles.permissionTitle}>
                      مطلوب إذن التثبيت من النظام
                    </Text>
                    <Text style={styles.permissionDesc}>
                      لتثبيت التحديث مباشرة من داخل التطبيق، فعِّل خيار «السماح من هذا المصدر» لتطبيق نُون ثم ارجع.
                    </Text>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={openPermissionSettings}
                      style={styles.primaryBtnWrapper}
                    >
                      <LinearGradient
                        colors={['#FFA726', '#F57C00']}
                        style={styles.primaryBtn}
                      >
                        <Text style={styles.primaryBtnText}>فتح الإعدادات والسماح</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}

                {status === 'installing' && (
                  <View style={styles.centerStateBox}>
                    <ActivityIndicator size="small" color={COLORS.amberGlow} />
                    <Text style={styles.stateSub}>جاري فتح مُثبِّت أندرويد...</Text>
                  </View>
                )}

                {(status === 'available' || status === 'ready-to-install') && (
                  <View style={styles.actionsCol}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={
                        status === 'ready-to-install'
                          ? retryInstallAfterPermission
                          : startDownloadAndInstall
                      }
                      style={styles.primaryBtnWrapper}
                    >
                      <LinearGradient
                        colors={['#FFA726', '#F57C00']}
                        style={styles.primaryBtn}
                      >
                        <DownloadUpdateIcon size={18} color="#090D16" />
                        <Text style={styles.primaryBtnText}>
                          {status === 'ready-to-install'
                            ? 'تثبيت التحديث الآن'
                            : 'تحميل وتثبيت التحديث'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <View style={styles.dualRow}>
                      <TouchableOpacity onPress={skipCurrentVersion} style={styles.ghostBtn}>
                        <Text style={styles.ghostBtnText}>تجاهل الإصدار</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={closeUpdateModal} style={styles.ghostBtn}>
                        <Text style={styles.ghostBtnText}>لاحقاً</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            )}

          {/* Up To Date / Idle / Error States */}
          {(status === 'up-to-date' || status === 'idle' || status === 'error') && (
            <View style={styles.idleSection}>
              {status === 'error' ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>
                    {errorMessage || 'تعذر الاتصال بخادم التحديثات'}
                  </Text>
                </View>
              ) : status === 'up-to-date' ? (
                <View style={styles.upToDateBox}>
                  <ShieldCheckIcon size={36} color="#10B981" />
                  <Text style={styles.stateTitle}>تطبيق نُون محدَّث</Text>
                  <Text style={styles.stateSub}>
                    أنت تستخدم أحدث إصدار متاح (v{currentVersionName})
                  </Text>
                </View>
              ) : (
                <View style={styles.upToDateBox}>
                  <DownloadUpdateIcon size={36} color={COLORS.amberGlow} />
                  <Text style={styles.stateTitle}>
                    {hasConfiguredSource
                      ? 'جاهز للتحقق من التحديثات'
                      : 'قم بربط مصدر التحديثات'}
                  </Text>
                  <Text style={styles.stateSub}>
                    {hasConfiguredSource
                      ? 'اضغط للتحقق من توفر إصدار جديد على GitHub أو الخادم'
                      : 'أدخل اسم مستودع GitHub أو رابط ملف JSON ليتم الفحص والتحديث تلقائياً'}
                  </Text>
                </View>
              )}

              {hasConfiguredSource && (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => checkForUpdates(false)}
                  style={styles.primaryBtnWrapper}
                >
                  <LinearGradient colors={['#FFA726', '#F57C00']} style={styles.primaryBtn}>
                    <RefreshIcon size={18} color="#090D16" />
                    <Text style={styles.primaryBtnText}>التحقق من التحديثات الآن</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Toggle Source Settings */}
          <TouchableOpacity
            onPress={() => setShowSourceEditor((v) => !v)}
            style={styles.configToggleBtn}
          >
            <Text style={styles.configToggleText}>
              {showSourceEditor
                ? 'إخفاء إعدادات مصدر التحديثات ▲'
                : 'إعدادات مصدر التحديثات (GitHub / JSON) ▼'}
            </Text>
          </TouchableOpacity>

          {(showSourceEditor || (!hasConfiguredSource && status !== 'checking')) && (
            <View style={styles.sourceEditorCard}>
              <Text style={styles.inputLabel}>مستودع GitHub Releases (مثال: user/noon-quran)</Text>
              <TextInput
                style={styles.sourceInput}
                value={repoInput}
                onChangeText={setRepoInput}
                placeholder="username/noon-quran"
                placeholderTextColor="#64748B"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={styles.inputLabel}>أو رابط ملف JSON المباشر (اختياري)</Text>
              <TextInput
                style={styles.sourceInput}
                value={manifestInput}
                onChangeText={setManifestInput}
                placeholder="https://example.com/release-manifest.json"
                placeholderTextColor="#64748B"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSaveAndCheck}
                style={styles.saveCheckBtn}
              >
                <Text style={styles.saveCheckBtnText}>حفظ المصدر والفحص الآن</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.2,
    borderColor: 'rgba(245, 166, 35, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.65,
    shadowRadius: 20,
    elevation: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleGroup: {
    flex: 1,
    alignItems: 'flex-end',
    marginHorizontal: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
  },
  versionSubtitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_500Medium',
    color: '#94A3B8',
  },
  badgeIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(245, 166, 35, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerStateBox: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  stateTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
    textAlign: 'center',
  },
  stateSub: {
    fontSize: 13,
    fontFamily: 'Tajawal_400Regular',
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
  releaseBox: {
    gap: 12,
  },
  versionCompareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  oldVersionPill: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  oldVersionText: {
    color: '#94A3B8',
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 13,
  },
  arrowText: {
    color: '#F5A623',
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
  },
  newVersionPill: {
    backgroundColor: 'rgba(245, 166, 35, 0.18)',
    borderWidth: 1,
    borderColor: '#F5A623',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  newVersionText: {
    color: '#F5A623',
    fontFamily: 'Cairo_700Bold',
    fontSize: 13,
  },
  sizeHint: {
    fontSize: 12,
    fontFamily: 'Tajawal_500Medium',
    color: '#CBD5E1',
    textAlign: 'center',
  },
  notesBox: {
    maxHeight: 140,
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  notesLabel: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#F5A623',
    textAlign: 'right',
    marginBottom: 4,
  },
  notesBody: {
    fontSize: 13,
    fontFamily: 'Tajawal_400Regular',
    color: '#CBD5E1',
    textAlign: 'right',
    lineHeight: 21,
  },
  progressSection: {
    gap: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressPct: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#F5A623',
  },
  progressStats: {
    fontSize: 12,
    fontFamily: 'Tajawal_500Medium',
    color: '#94A3B8',
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#0F172A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F5A623',
    borderRadius: 4,
  },
  permissionCard: {
    backgroundColor: 'rgba(245, 166, 35, 0.08)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(245, 166, 35, 0.3)',
    gap: 8,
  },
  permissionTitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#F5A623',
    textAlign: 'right',
  },
  permissionDesc: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    color: '#CBD5E1',
    textAlign: 'right',
    lineHeight: 19,
  },
  actionsCol: {
    gap: 10,
  },
  primaryBtnWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryBtnText: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#090D16',
  },
  secondaryBtn: {
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  secondaryBtnText: {
    color: '#EF4444',
    fontFamily: 'Cairo_700Bold',
    fontSize: 13,
  },
  dualRow: {
    flexDirection: 'row',
    gap: 10,
  },
  ghostBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    alignItems: 'center',
  },
  ghostBtnText: {
    fontSize: 13,
    fontFamily: 'Cairo_600SemiBold',
    color: '#94A3B8',
  },
  idleSection: {
    gap: 12,
  },
  upToDateBox: {
    alignItems: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 12,
    padding: 12,
  },
  errorText: {
    color: '#FCA5A5',
    fontFamily: 'Tajawal_500Medium',
    fontSize: 13,
    textAlign: 'right',
    lineHeight: 20,
  },
  configToggleBtn: {
    marginTop: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  configToggleText: {
    fontSize: 12,
    fontFamily: 'Cairo_600SemiBold',
    color: '#64748B',
  },
  sourceEditorCard: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  inputLabel: {
    fontSize: 11,
    fontFamily: 'Tajawal_500Medium',
    color: '#94A3B8',
    textAlign: 'right',
  },
  sourceInput: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: '#F8FAFC',
    fontSize: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  saveCheckBtn: {
    backgroundColor: 'rgba(245, 166, 35, 0.16)',
    borderWidth: 1,
    borderColor: '#F5A623',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  saveCheckBtnText: {
    color: '#F5A623',
    fontFamily: 'Cairo_700Bold',
    fontSize: 13,
  },
});
