import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import colors from '../utils/colors';
import ICONS from '../utils/ICONS';

const DaySummaryScreen = ({ navigation }) => {
  const { getDayData, modes } = useApp();
  const [compareMode, setCompareMode] = useState(false);

  const dateKey = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const shareApp = async () => {
    try {
      await Share.share({
        message: 'Cool app!',  
        title: 'Track with One Tap',
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const dayData = useMemo(() => getDayData(dateKey) || null, [getDayData, dateKey]);

  const titleDate = useMemo(() => {
    const d = new Date(dateKey);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  }, [dateKey]);

  const getMode = (modeId) => modes.find(m => m.id === modeId);

  const sessionsSorted = useMemo(() => {
    const list = Array.isArray(dayData?.sessions) ? [...dayData.sessions] : [];
    list.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    return list;
  }, [dayData]);

  const totalTime = useMemo(() => {
    if (typeof dayData?.totalTime === 'number') return dayData.totalTime;
    return sessionsSorted.reduce((sum, s) => sum + (s.duration || 0), 0);
  }, [dayData, sessionsSorted]);

  const breakdownList = useMemo(() => {
    const mb = dayData?.modeBreakdown || {};
    const entries = Object.keys(mb).map((modeId) => {
      const sec = mb[modeId] || 0;
      const mode = getMode(modeId);
      return {
        modeId,
        seconds: sec,
        label: mode?.label || 'Unknown',
        color: mode?.color || '#64748B',
        isDefault: !!mode?.isDefault,
        iconName: mode?.iconName,
        icon: mode?.icon,
      };
    });

    entries.sort((a, b) => b.seconds - a.seconds);
    return entries;
  }, [dayData, modes]);

  const top3 = useMemo(() => breakdownList.slice(0, 3), [breakdownList]);

  const formatHM = (seconds) => {
    const s = Math.max(0, seconds || 0);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h <= 0) return `${m}m`;
    return `${h}h ${String(m).padStart(2, '0')}m`;
  };

  const formatTimeRange = (startIso, endIso) => {
    if (!startIso) return '--:--';
    const s = new Date(startIso);
    const e = endIso ? new Date(endIso) : null;

    const sh = String(s.getHours()).padStart(2, '0');
    const sm = String(s.getMinutes()).padStart(2, '0');

    if (!e) return `${sh}:${sm} - ...`;

    const eh = String(e.getHours()).padStart(2, '0');
    const em = String(e.getMinutes()).padStart(2, '0');
    return `${sh}:${sm} - ${eh}:${em}`;
  };

  const getModeIconSource = (item) => {
    if (item.isDefault && item.iconName && ICONS[item.iconName]) return ICONS[item.iconName];
    if (!item.isDefault && item.icon) return item.icon;
    return ICONS.Circle || ICONS.Home; // подставь любой существующий
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header (без back, потому что это tab) */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Day Summary</Text>
          <Text style={styles.headerSub}>{titleDate}</Text>
        </View>

        <TouchableOpacity onPress={() => shareApp()} style={styles.headerBtn} activeOpacity={0.85}>
          <Image source={ICONS.share || require('../../assets/share.png')} style={styles.headerIcon} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Timeline</Text>

          <View style={styles.card}>
            {sessionsSorted.length === 0 ? (
              <Text style={styles.emptyText}>No sessions for today yet.</Text>
            ) : (
              <View style={{ gap: 10 }}>
                {sessionsSorted.map((s) => {
                  const mode = getMode(s.modeId);
                  const barColor = mode?.color || '#64748B';

                  return (
                    <View key={s.id} style={styles.timelineRow}>
                      <View style={[styles.timelineBar, { backgroundColor: barColor }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.timelineTitle}>{mode?.label || s.modeName || 'Mode'}</Text>
                        <Text style={styles.timelineTime}>{formatTimeRange(s.startTime, s.endTime)}</Text>
                      </View>
                      <Text style={styles.timelineDur}>{formatHM(s.duration)}</Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        {/* Distribution */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Distribution</Text>

          <View style={styles.card}>
            {breakdownList.length === 0 ? (
              <Text style={styles.emptyText}>No data to show distribution.</Text>
            ) : (
              <View style={{ gap: 12 }}>
                {breakdownList.map((item) => {
                  const pct = totalTime > 0 ? Math.round((item.seconds / totalTime) * 100) : 0;

                  return (
                    <View key={item.modeId} style={styles.distRow}>
                      <View style={styles.distLeft}>
                        <View style={[styles.distDot, { backgroundColor: item.color }]} />
                        <Text style={styles.distLabel} numberOfLines={1}>{item.label}</Text>
                      </View>

                      <Text style={styles.distPct}>{pct}%</Text>

                      <View style={styles.distBarWrap}>
                        <View style={styles.distBarBg} />
                        <View style={[styles.distBarFill, { width: `${pct}%`, backgroundColor: item.color }]} />
                      </View>

                      <Text style={styles.distTime}>{formatHM(item.seconds)}</Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        {/* Top Activities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Activities</Text>

          {top3.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.emptyText}>No top activities yet.</Text>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {top3.map((item, idx) => (
                <View key={item.modeId} style={styles.topCard}>
                  <Text style={styles.rank}>#{idx + 1}</Text>

                  <View style={[styles.topIconWrap, { backgroundColor: `${item.color}22`, borderColor: `${item.color}55` }]}>
                    <Image source={getModeIconSource(item)} style={styles.topIcon} />
                  </View>

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.topTitle} numberOfLines={1}>{item.label}</Text>
                    <Text style={styles.topSub}>
                      {totalTime > 0 ? Math.round((item.seconds / totalTime) * 100) : 0}% of your day • {formatHM(item.seconds)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Compare Toggle (пока UI, логику сравнения добавим следующим шагом) */}
        <View style={styles.section}>
          <TouchableOpacity
            onPress={() => setCompareMode(v => !v)}
            style={[styles.compareBtn, compareMode ? styles.compareBtnOn : styles.compareBtnOff]}
            activeOpacity={0.9}
          >
            <Text style={[styles.compareText, compareMode ? styles.compareTextOn : styles.compareTextOff]}>
              {compareMode ? 'Comparing with Yesterday' : 'Compare with Yesterday'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default DaySummaryScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },

  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.header,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: { width: 18, height: 18, tintColor: '#FFFFFFE6' },
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  headerSub: { marginTop: 2, color: colors.textMuted, fontSize: 12, fontWeight: '700' },

  content: { padding: 16, paddingBottom: 60 },

  section: { marginTop: 14 },
  sectionTitle: { color: colors.textMuted, fontSize: 13, fontWeight: '800', marginBottom: 10 },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
  },

  emptyText: { color: colors.textMuted, fontSize: 13, fontWeight: '700', textAlign: 'center', paddingVertical: 8 },

  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timelineBar: { width: 4, height: 44, borderRadius: 999 },
  timelineTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  timelineTime: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginTop: 2 },
  timelineDur: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },

  distRow: { gap: 8 },
  distLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  distDot: { width: 10, height: 10, borderRadius: 999 },
  distLabel: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '900' },
  distPct: { position: 'absolute', right: 0, top: 0, color: colors.textMuted, fontSize: 12, fontWeight: '800' },

  distBarWrap: { position: 'relative', height: 10, borderRadius: 999, overflow: 'hidden' },
  distBarBg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.bgIcon },
  distBarFill: { height: '100%', borderRadius: 999 },

  distTime: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },

  topCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
  },
  rank: { color: colors.textMuted, fontSize: 20, fontWeight: '900', width: 36 },

  topIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topIcon: { width: 22, height: 22, tintColor: '#FFFFFF' },
  topTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  topSub: { marginTop: 4, color: colors.textMuted, fontSize: 12, fontWeight: '700' },

  compareBtn: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareBtnOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  compareBtnOff: { backgroundColor: colors.surface, borderColor: colors.border },
  compareText: { fontSize: 13, fontWeight: '900' },
  compareTextOn: { color: '#FFFFFF' },
  compareTextOff: { color: colors.textMuted },
});