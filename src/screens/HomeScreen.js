import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import ICONS from '../utils/ICONS';
import colors from '../utils/colors';

const HomeScreen = ({ navigation }) => {
  const {
    modes,
    startTracking,
    stopTracking,
    isTracking,
    currentSession,
    liveDuration,
    trackingHistory
  } = useApp();

  const today = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  }, []);

  const currentModeId = currentSession?.modeId || modes?.[0]?.id;
  const currentModeData = useMemo(() => {
    return modes.find(m => m.id === currentModeId) || modes[0];
  }, [modes, currentModeId]);

  const modeActive = modes.filter(item => item.isDisabled === false )
  // console.log('modes', currentModeData.color)

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const formatStartTime = (isoString) => {
    if (!isoString) return '--:--';
    const date = new Date(isoString);
    const h = date.getHours();
    const m = date.getMinutes();
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const handleModePress = async (modeId) => {
    await startTracking(modeId);
  };

  // Mock timeline data (как у тебя в вебе)
  const timelineData = [
    { start: 0, end: 25, color: '#64748B' },  // sleep
    { start: 25, end: 50, color: '#3B82F6' }, // work
    { start: 50, end: 55, color: '#F97316' }, // food
    { start: 55, end: 75, color: '#3B82F6' }, // work
    { start: 75, end: 82, color: '#A855F7' }, // rest
    { start: 82, end: 95, color: '#EC4899' }, // social
    { start: 95, end: 100, color: '#A855F7' }, // rest
  ];

  const stats = useMemo(() => {
  // собираем все сессии в один список
  const allSessions = (trackingHistory || []).flatMap(d => d.sessions || []);
  if (allSessions.length === 0) {
    return {
      most: null,
      streak: null,
    };
  }

  // 1) Most Time = суммарное время по modeId
  const totals = {};
  for (const s of allSessions) {
    totals[s.modeId] = (totals[s.modeId] || 0) + (s.duration || 0);
  }

  let mostModeId = null;
  let mostSeconds = 0;
  Object.keys(totals).forEach((modeId) => {
    if (totals[modeId] > mostSeconds) {
      mostSeconds = totals[modeId];
      mostModeId = modeId;
    }
  });

  // 2) Longest Streak = самая длинная сессия
  let longest = allSessions[0];
  for (const s of allSessions) {
    if ((s.duration || 0) > (longest.duration || 0)) longest = s;
  }

  const mostMode = modes.find(m => m.id === mostModeId);
  const longestMode = modes.find(m => m.id === longest.modeId);

  return {
    most: mostModeId
      ? { label: mostMode?.label || 'Unknown', seconds: mostSeconds }
      : null,
    streak: longest
      ? { label: longestMode?.label || 'Unknown', seconds: longest.duration || 0 }
      : null,
  };
}, [trackingHistory, modes]);

const formatShort = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}m`;
};

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.todayLabel}>Today</Text>
          <Text style={styles.todayTitle}>{today}</Text>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('Settings')}
          style={styles.settingsBtn}
          activeOpacity={0.85}
        >
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Day Timeline</Text>

          <View style={styles.timelineCard}>
            <View style={styles.timelineBar}>
              {timelineData.map((seg, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.timelineSegment,
                    {
                      width: `${seg.end - seg.start}%`,
                      backgroundColor: seg.color,
                    },
                  ]}
                />
              ))}
            </View>

            <View style={styles.timelineLabels}>
              <Text style={styles.timelineLabelText}>12AM</Text>
              <Text style={styles.timelineLabelText}>6AM</Text>
              <Text style={styles.timelineLabelText}>12PM</Text>
              <Text style={styles.timelineLabelText}>6PM</Text>
              <Text style={styles.timelineLabelText}>12AM</Text>
            </View>
          </View>
        </View>

        {/* Live Timer Card */}
        {currentModeData && (
          <View style={styles.section}>
            <View style={styles.timerGlow} />

            <View style={styles.timerCard}>
              <View style={styles.timerHeaderRow}>
                <View style={[styles.modeIconWrap, { backgroundColor: currentModeData.color }]}>
                  {/* <Text style={styles.modeIconText}>⏱</Text> */}
                  <Image source={ICONS[currentModeData.iconName]} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.nowLabel}>Now:</Text>
                  <Text style={styles.modeLabel}>{currentModeData.label}</Text>
                </View>

                <View style={styles.liveRow}>
                  <View style={[styles.liveDot, { backgroundColor: currentModeData.color }]} />
                  <Text style={styles.liveText}>Tracking live</Text>
                </View>
              </View>

              <View style={styles.timerCenter}>
                <Text style={[styles.timerBig, { color: colors.text }]}>
                  {formatTime(isTracking ? liveDuration : 0)}
                </Text>

                <Text style={styles.startedText}>
                  Started at {formatStartTime(currentSession?.startTime)}
                </Text>
              </View>

              <View style={styles.timerActionsRow}>
                {isTracking ? (
                  <TouchableOpacity
                    style={styles.stopBtn}
                    onPress={stopTracking}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.stopBtnText}>Stop</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.startBtn}
                    onPress={() => handleModePress(currentModeData.id)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.startBtnText}>Start</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.section}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Most Time</Text>
            <Text style={styles.statTitle}>{stats.most?.label || '—'}</Text>
            <Text style={styles.statValueBlue}>
              {stats.most ? formatShort(stats.most.seconds) : '—'}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Longest Streak</Text>
            <Text style={styles.statTitle}>{stats.streak?.label || '—'}</Text>
            <Text style={styles.statValuePurple}>
              {stats.streak ? formatShort(stats.streak.seconds) : '—'}
            </Text>
          </View>
        </View>
      </View>

        {/* Mode Buttons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Switch Mode</Text>

          <View style={styles.modesGrid}>
            {modeActive.map((mode) => {
              const isActive = currentSession?.modeId === mode.id;

              return (
                <TouchableOpacity
                  key={mode.id}
                  style={[
                    styles.modeBtn,
                    isActive ? styles.modeBtnActive : styles.modeBtnIdle,
                  ]}
                  onPress={() => handleModePress(mode.id)}
                  activeOpacity={0.85}
                >
                  <View style={[styles.modeIconSmall, { borderRadius: 14, backgroundColor: mode.color }]}>
                    {/* <Text style={styles.modeIconSmallText}>★</Text> */}
                    {/* <Image source={mode.icon} /> */}
                    <Image source={mode.isDefault ? ICONS[mode.iconName] : mode.icon} />
                  </View>

                  <Text style={styles.modeBtnText}>{mode.label}</Text>
                </TouchableOpacity>
              );
            })}

            {/* Add Mode */}
            <TouchableOpacity
              style={[styles.modeBtn, styles.addModeBtn]}
              onPress={() => navigation.navigate('CreateMode')}
              activeOpacity={0.85}
            >
              <View style={styles.addModeIcon}>
                <Text style={styles.addModeIconText}>＋</Text>
              </View>
              <Text style={styles.addModeText}>Add Mode</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Summary Button */}
        {/* <TouchableOpacity
          style={styles.summaryBtn}
          onPress={() => navigation.navigate('SummaryScreen')}
          activeOpacity={0.9}
        >
          <Text style={styles.summaryBtnText}>📊 View Day Summary</Text>
        </TouchableOpacity> */}

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Bottom Navigation */}
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  todayLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  todayTitle: {
    marginTop: 4,
    fontSize: 20,
    color: colors.text,
    fontWeight: '800',
  },
  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: colors.bgIcon,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIcon: {
    fontSize: 18,
    color: colors.textMuted,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 24,
  },

  section: {
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '700',
    marginBottom: 10,
  },

  timelineCard: {
    backgroundColor: colors.bgIcon,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 18,
    padding: 14,
  },
  timelineBar: {
    flexDirection: 'row',
    height: 18,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.bgIcon,
  },
  timelineSegment: {
    height: '100%',
  },
  timelineLabels: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timelineLabelText: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },

  timerGlow: {
    position: 'absolute',
    left: 10,
    right: 10,
    top: 12,
    height: 140,
    borderRadius: 30,
    backgroundColor: colors.accentBorder,
    blurRadius: 20,
  },

  timerCard: {
    backgroundColor: colors.bgIcon,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 24,
    padding: 16,
    overflow: 'hidden',
  },
  timerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.bgIcon,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  modeIconText: {
    fontSize: 18,
    color: colors.text,
  },
  nowLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  modeLabel: {
    marginTop: 2,
    fontSize: 18,
    color: colors.text,
    fontWeight: '800',
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  liveText: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },

  timerCenter: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  timerBig: {
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: 1,
    color: colors.text,
  },
  startedText: {
    marginTop: 8,
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },

  timerActionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  startBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtnText: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 14,
  },
  stopBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopBtnText: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 14,
  },

  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.bgIcon,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 18,
    padding: 14,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  statTitle: {
    marginTop: 6,
    fontSize: 16,
    color: colors.text,
    fontWeight: '800',
  },
  statValueBlue: {
    marginTop: 6,
    fontSize: 13,
    color: '#60A5FA',
    fontWeight: '800',
  },
  statValuePurple: {
    marginTop: 6,
    fontSize: 13,
    color: '#C084FC',
    fontWeight: '800',
  },

  modesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  modeBtn: {
    width: '48%',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.bgIcon,
    alignItems: 'center',
    gap: 10,
  },
  modeBtnActive: {
    borderColor: colors.accentBorder,
    backgroundColor: colors.accentSoft,
  },
  modeBtnIdle: {},

  modeIconSmall: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeIconSmallText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  modeBtnText: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 13,
  },

  addModeBtn: {
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  addModeIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addModeIconText: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 20,
    marginTop: -2,
  },
  addModeText: {
    color: colors.textMuted,
    fontWeight: '800',
    fontSize: 13,
  },

  summaryBtn: {
    marginTop: 18,
    width: '100%',
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryBtnText: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 14,
  },
});