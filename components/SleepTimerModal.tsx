import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { useAudioStore } from '../store/useAudioStore';
import { COLORS } from '../constants/theme';
import { CrescentMoonIcon, CheckIcon } from './SvgIcons';

interface SleepTimerModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SleepTimerModal: React.FC<SleepTimerModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    sleepTimerMinutes,
    sleepTimerRemainingSeconds,
    setSleepTimer,
    clearSleepTimer,
  } = useAudioStore(
    useShallow((s) => ({
      sleepTimerMinutes: s.sleepTimerMinutes,
      sleepTimerRemainingSeconds: s.sleepTimerRemainingSeconds,
      setSleepTimer: s.setSleepTimer,
      clearSleepTimer: s.clearSleepTimer,
    }))
  );

  const options = [
    { label: '15 دقيقة', value: 15 },
    { label: '30 دقيقة', value: 30 },
    { label: '45 دقيقة', value: 45 },
    { label: '60 دقيقة (ساعة)', value: 60 },
    { label: 'نهاية السورة الحالية', value: -1 },
  ];

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={styles.backdrop}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalCard}
        >
          {/* Header */}
          <View style={styles.header}>
            <CrescentMoonIcon size={24} color={COLORS.amberGlow} />
            <Text style={styles.modalTitle}>مؤقت النوم والسكينة</Text>
          </View>
          <Text style={styles.modalSubtitle}>
            سيتوقف الصوت تلقائياً بعد انقضاء الوقت المحدد لمساعدتك على الاسترخاء والنوم
          </Text>

          {/* Active countdown display if set */}
          {sleepTimerRemainingSeconds !== null && (
            <View style={styles.countdownBadge}>
              <Text style={styles.countdownText}>
                متبقي: {formatCountdown(sleepTimerRemainingSeconds)}
              </Text>
            </View>
          )}

          {/* Options List */}
          <View style={styles.optionsList}>
            {options.map((opt) => {
              const isSelected = sleepTimerMinutes === opt.value;
              return (
                <TouchableOpacity
                  key={`opt-${opt.value}`}
                  onPress={() => {
                    setSleepTimer(opt.value);
                    onClose();
                  }}
                  style={[
                    styles.optionRow,
                    isSelected && styles.optionRowActive,
                  ]}
                >
                  <View style={[styles.radioBox, isSelected && styles.radioBoxActive]}>
                    {isSelected && <CheckIcon size={14} color="#090D16" />}
                  </View>
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}

            {/* Cancel Timer Option */}
            {sleepTimerMinutes !== null && (
              <TouchableOpacity
                onPress={() => {
                  clearSleepTimer();
                  onClose();
                }}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelBtnText}>إيقاف المؤقت</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#F8FAFC',
  },
  modalSubtitle: {
    fontSize: 13,
    fontFamily: 'Tajawal_400Regular',
    color: '#94A3B8',
    textAlign: 'right',
    lineHeight: 20,
    marginBottom: 20,
  },
  countdownBadge: {
    backgroundColor: 'rgba(245, 166, 35, 0.12)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F5A623',
  },
  countdownText: {
    color: '#F5A623',
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 14,
  },
  optionsList: {
    gap: 10,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  optionRowActive: {
    borderColor: '#F5A623',
    backgroundColor: 'rgba(245, 166, 35, 0.06)',
  },
  optionText: {
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
    color: '#CBD5E1',
  },
  optionTextActive: {
    color: '#F5A623',
    fontFamily: 'Cairo_700Bold',
  },
  radioBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioBoxActive: {
    borderColor: '#F5A623',
    backgroundColor: '#F5A623',
  },
  cancelBtn: {
    marginTop: 10,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  cancelBtnText: {
    color: '#EF4444',
    fontFamily: 'Cairo_700Bold',
    fontSize: 14,
  },
});
