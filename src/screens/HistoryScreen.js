import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import colors from '../utils/colors';
import ICONS from '../utils/ICONS';

const HistoryScreen = ({ navigation }) => {
  const { getWeekData, getMonthData, modes } = useApp();

  const [view, setView] = useState('week'); // 'week' | 'month'
  const [weekOffset, setWeekOffset] = useState(0); // 0 = текущая неделя, -1 = прошлая, -2...

  const today = useMemo(() => new Date(), []);

  const formatDateKey = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const startOfWeek = (date) => {
    // week starts Monday
    const d = new Date(date);
    const day = d.getDay(); // 0 Sun .. 6 Sat
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const addDays = (date, n) => {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
  };

  const getMode = (modeId) => modes.find(m => m.id === modeId);

  const weekStartDate = useMemo(() => {
    const base = startOfWeek(today);
    return addDays(base, weekOffset * 7);
  }, [today, weekOffset]);

  const weekTitle = useMemo(() => {
    const m = weekStartDate.toLocaleDateString('en-US', { month: 'long' });
    const y = weekStartDate.getFullYear();
    return `${m} ${y}`;
  }, [weekStartDate]);

  const weekDays = useMemo(() => {
    const startKey = formatDateKey(weekStartDate);
    return getWeekData(startKey); // [{date, sessions, totalTime, modeBreakdown}]
  }, [getWeekData, weekStartDate]);

  const monthData = useMemo(() => {
    const y = today.getFullYear();
    const mo = today.getMonth();
    return getMonthData(y, mo); // массив дней месяца
  }, [getMonthData, today]);

  const getTopModeForDay = (dayData) => {
    const mb = dayData?.modeBreakdown || {};
    let topId = null;
    let topSec = 0;

    Object.keys(mb).forEach((id) => {
      const sec = mb[id] || 0;
      if (sec > topSec) {
        topSec = sec;
        topId = id;
      }
    });

    return { topId, topSec };
  };

  const formatHM = (seconds) => {
    const s = Math.max(0, seconds || 0);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h <= 0) return `${m}m`;
    return `${h}h ${String(m).padStart(2, '0')}m`;
  };

  const getDayLabel = (dateKey) => {
    const d = new Date(dateKey);
    return d.toLocaleDateString('en-US', { weekday: 'short' }); // Mon, Tue...
  };

  const getDayNumber = (dateKey) => {
    const d = new Date(dateKey);
    return String(d.getDate());
  };

  const isTodayKey = (dateKey) => {
    const d = new Date(dateKey);
    return (
      d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate()
    );
  };

  const goPrevWeek = () => setWeekOffset((v) => v - 1);
  const goNextWeek = () => {
    // не даём уходить в будущее
    if (weekOffset < 0) setWeekOffset((v) => v + 1);
  };

  const openDay = (dateKey, hasData) => {
    if (!hasData) return;
    navigation.navigate('DaySummary', { dateKey }); // если хочешь — сделаем tab DaySummary без route
  };

  const renderTimelineMini = (dayData) => {
    // мини-лента по modeBreakdown (без привязки к времени суток)
    const mb = dayData?.modeBreakdown || {};
    const total = dayData?.totalTime || 0;
    if (!total) {
      return (
        <View style={[styles.timelineStrip, { backgroundColor: colors.bgIcon }]}>
          <View style={[styles.timelineSeg, { width: '100%', backgroundColor: '#FFFFFF1A' }]} />
        </View>
      );
    }

    const parts = Object.keys(mb)
      .map((modeId) => {
        const sec = mb[modeId] || 0;
        const mode = getMode(modeId);
        return {
          modeId,
          sec,
          color: mode?.color || '#64748B',
        };
      })
      .filter(p => p.sec > 0)
      .sort((a, b) => b.sec - a.sec);

    return (
      <View style={[styles.timelineStrip, { backgroundColor: colors.bgIcon }]}>
        {parts.map((p) => {
          const pct = total > 0 ? (p.sec / total) * 100 : 0;
          return (
            <View
              key={p.modeId}
              style={[styles.timelineSeg, { width: `${pct}%`, backgroundColor: p.color }]}
            />
          );
        })}
      </View>
    );
  };

  // Week summary (простая аналитика)
  const weekSummary = useMemo(() => {
    const list = Array.isArray(weekDays) ? weekDays : [];
    const total = list.reduce((sum, d) => sum + (d.totalTime || 0), 0);

    // для примера: work/rest считаем по id (если надо по label — скажи)
    const work = list.reduce((sum, d) => sum + ((d.modeBreakdown?.work || 0)), 0);
    const rest = list.reduce((sum, d) => sum + ((d.modeBreakdown?.rest || 0)), 0);
    const sleep = list.reduce((sum, d) => sum + ((d.modeBreakdown?.sleep || 0)), 0);
    const social = list.reduce((sum, d) => sum + ((d.modeBreakdown?.social || 0)), 0);

    const avgSleep = sleep > 0 ? sleep / 7 : 0;

    return {
      total,
      work,
      rest,
      avgSleep,
      social,
    };
  }, [weekDays]);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header (tab screen) */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.hTitle}>History</Text>
          <Text style={styles.hSub}>{weekTitle}</Text>
        </View>

        <View style={styles.headerNav}>
          <TouchableOpacity onPress={goPrevWeek} style={styles.navBtn} activeOpacity={0.85}>
            <Image source={require('../../assets/left.png')} style={styles.navIcon} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={goNextWeek}
            style={[styles.navBtn, weekOffset >= 0 ? styles.navBtnDisabled : null]}
            activeOpacity={0.85}
            disabled={weekOffset >= 0}
          >
            <Image source={require('../../assets/right.png')} style={styles.navIcon} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Toggle */}
      <View style={styles.toggleWrap}>
        <View style={styles.toggleCard}>
          <TouchableOpacity
            onPress={() => setView('week')}
            style={[styles.toggleBtn, view === 'week' ? styles.toggleBtnOn : null]}
            activeOpacity={0.9}
          >
            <Text style={[styles.toggleText, view === 'week' ? styles.toggleTextOn : null]}>Week</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setView('month')}
            style={[styles.toggleBtn, view === 'month' ? styles.toggleBtnOn : null]}
            activeOpacity={0.9}
          >
            <Text style={[styles.toggleText, view === 'month' ? styles.toggleTextOn : null]}>Month</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {view === 'week' ? (
          <View style={{ gap: 12 }}>
            {(weekDays || []).map((dayData) => {
              const dateKey = dayData.date;
              const hasData = (dayData.totalTime || 0) > 0;
              const isToday = isTodayKey(dateKey);

              const { topId, topSec } = getTopModeForDay(dayData);
              const topMode = topId ? getMode(topId) : null;

              return (
                <TouchableOpacity
                  key={dateKey}
                  onPress={() => openDay(dateKey, hasData)}
                  activeOpacity={0.9}
                  style={[
                    styles.dayCard,
                    isToday ? styles.dayCardToday : null,
                    !hasData ? styles.dayCardNoData : null,
                  ]}
                >
                  <View style={styles.dayTopRow}>
                    <View style={styles.dayLeft}>
                      <View style={styles.dayDateWrap}>
                        <Text style={styles.dayName}>{getDayLabel(dateKey)}</Text>
                        <Text style={styles.dayNum}>{getDayNumber(dateKey)}</Text>
                      </View>

                      {isToday ? (
                        <View style={styles.todayPill}>
                          <Text style={styles.todayPillText}>Today</Text>
                        </View>
                      ) : null}
                    </View>

                    {hasData ? (
                      <View style={styles.dayRight}>
                        <Text style={styles.topModeLabel}>{topMode?.label || 'Top mode'}</Text>
                        <Text style={styles.topModeHours}>{formatHM(topSec)}</Text>
                      </View>
                    ) : (
                      <Text style={styles.noDataText}>No data</Text>
                    )}
                  </View>

                  {renderTimelineMini(dayData)}

                  {hasData ? (
                    <View style={styles.dayMetaRow}>
                      <View style={styles.metaItem}>
                        <Image source={ICONS.calendar || require('../../assets/calendar.png')} style={styles.metaIcon} />
                        <Text style={styles.metaText}>{new Date(dateKey).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</Text>
                      </View>

                      <View style={styles.metaItem}>
                        <Image source={ICONS.trending || require('../../assets/trending.png')} style={styles.metaIcon} />
                        <Text style={styles.metaText}>{formatHM(dayData.totalTime)} tracked</Text>
                      </View>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View>
            {/* Month header */}
            <View style={styles.monthHeaderRow}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <Text key={`${d}-${i}`} style={styles.monthHeaderText}>
                  {d}
                </Text>
              ))}
            </View>

            {/* Month grid (упрощённо: 31 кнопка подряд, как в вебе) */}
            <View style={styles.monthGrid}>
              {monthData.map((dayData) => {
                const dateKey = dayData.date;
                const dayNum = new Date(dateKey).getDate();
                const hasData = (dayData.totalTime || 0) > 0;
                const isToday = isTodayKey(dateKey);

                return (
                  <TouchableOpacity
                    key={dateKey}
                    onPress={() => openDay(dateKey, hasData)}
                    activeOpacity={0.9}
                    style={[
                      styles.monthCell,
                      isToday ? styles.monthCellToday : null,
                      hasData ? styles.monthCellHasData : styles.monthCellNoData,
                    ]}
                  >
                    <Text style={[
                      styles.monthCellText,
                      isToday ? styles.monthCellTextToday : null,
                      !hasData ? styles.monthCellTextNoData : null,
                    ]}>
                      {dayNum}
                    </Text>

                    {hasData ? (
                      <View style={styles.monthDots}>
                        <View style={[styles.dot, { backgroundColor: '#3B82F6' }]} />
                        <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                        <View style={[styles.dot, { backgroundColor: '#F59E0B' }]} />
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Week Summary */}
        <View style={styles.bigCard}>
          <View style={styles.bigCardHead}>
            <View style={styles.bigIconWrap}>
              <Image source={ICONS.trending || require('../../assets/trending.png')} style={styles.bigIcon} />
            </View>
            <Text style={styles.bigHeadText}>This Week Summary</Text>
          </View>

          <View style={styles.bigGrid}>
            <View style={styles.bigItem}>
              <Text style={styles.bigValue}>{formatHM(weekSummary.work)}</Text>
              <Text style={styles.bigLabel}>Total Working</Text>
            </View>
            <View style={styles.bigItem}>
              <Text style={styles.bigValue}>{formatHM(weekSummary.rest)}</Text>
              <Text style={styles.bigLabel}>Total Resting</Text>
            </View>
            <View style={styles.bigItem}>
              <Text style={styles.bigValue}>{formatHM(weekSummary.avgSleep)}</Text>
              <Text style={styles.bigLabel}>Avg Sleep</Text>
            </View>
            <View style={styles.bigItem}>
              <Text style={styles.bigValue}>{formatHM(weekSummary.social)}</Text>
              <Text style={styles.bigLabel}>Social Time</Text>
            </View>
          </View>
        </View>

        {/* Highlights (UI-only) */}
        <View style={styles.bigCard}>
          <View style={styles.bigCardHead}>
            <View style={[styles.bigIconWrap, { backgroundColor: '#F59E0B' }]}>
              <Image source={ICONS.award || require('../../assets/award.png')} style={styles.bigIcon} />
            </View>
            <Text style={styles.bigHeadText}>Weekly Highlights</Text>
          </View>

          <View style={{ gap: 12 }}>
            <View style={styles.hlRow}>
              <View style={[styles.hlEmojiWrap, { backgroundColor: '#3B82F622' }]}>
                <Text style={styles.hlEmoji}>🔥</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.hlTitle}>Streak</Text>
                <Text style={styles.hlSub}>Keep tracking every day!</Text>
              </View>
            </View>

            <View style={styles.hlRow}>
              <View style={[styles.hlEmojiWrap, { backgroundColor: `${colors.accent}22` }]}>
                <Text style={styles.hlEmoji}>⚡</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.hlTitle}>Productive day</Text>
                <Text style={styles.hlSub}>Your best day appears here</Text>
              </View>
            </View>

            <View style={styles.hlRow}>
              <View style={[styles.hlEmojiWrap, { backgroundColor: '#14B8A622' }]}>
                <Text style={styles.hlEmoji}>🎯</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.hlTitle}>Balance</Text>
                <Text style={styles.hlSub}>Good work-rest ratio</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default HistoryScreen;

const styles = StyleSheet.create({
  safe: { 
    flex: 1, 
    backgroundColor: colors.bg,
  },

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
  hTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  hSub: { marginTop: 2, color: colors.textMuted, fontSize: 12, fontWeight: '700' },

  headerNav: { flexDirection: 'row', gap: 10 },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: { opacity: 0.45 },
  navIcon: { width: 18, height: 18, tintColor: '#FFFFFFE6' },

  toggleWrap: { paddingHorizontal: 16, paddingTop: 12 },
  toggleCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 6,
    flexDirection: 'row',
    gap: 6,
  },
  toggleBtn: { flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  toggleBtnOn: { backgroundColor: colors.accent },
  toggleText: { color: colors.textMuted, fontSize: 13, fontWeight: '900' },
  toggleTextOn: { color: '#FFFFFF' },

  content: { padding: 16, paddingBottom: 60 },

  dayCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
  },
  dayCardToday: {
    borderColor: '#3B82F659',
    backgroundColor: '#3B82F612',
  },
  dayCardNoData: { opacity: 0.55 },

  dayTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  dayLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dayDateWrap: { alignItems: 'center', width: 44 },
  dayName: { color: colors.textMuted, fontSize: 11, fontWeight: '800' },
  dayNum: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 2 },

  todayPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#3B82F622',
    borderWidth: 1,
    borderColor: '#3B82F659',
  },
  todayPillText: { color: '#93C5FD', fontSize: 11, fontWeight: '900' },

  dayRight: { alignItems: 'flex-end' },
  topModeLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  topModeHours: { marginTop: 2, color: colors.textMuted, fontSize: 11, fontWeight: '800' },
  noDataText: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },

  timelineStrip: {
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
    flexDirection: 'row',
    marginTop: 2,
  },
  timelineSeg: { height: '100%' },

  dayMetaRow: { marginTop: 12, flexDirection: 'row', gap: 14 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaIcon: { width: 14, height: 14, tintColor: colors.textMuted },
  metaText: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },

  monthHeaderRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    marginBottom: 8 
  },
  monthHeaderText: {
    width: '14.28%',
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: 600,
    textAlign: 'center',
  },

  monthGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between', 
    gap: 10 
  },
  monthCell: {
    width: '12%',
    aspectRatio: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  monthCellToday: { borderColor: '#3B82F6', backgroundColor: '#3B82F622' },
  monthCellHasData: { backgroundColor: colors.surface, borderColor: colors.border },
  monthCellNoData: { backgroundColor: colors.bgIcon, opacity: 0.55 },

  monthCellText: { 
    color: colors.text, 
    fontSize: 12, 
    fontWeight: 700,
    textAlign: 'center',
    paddingBottom: 10
  },
  monthCellTextToday: { 
    color: '#082444',
    // paddingTop: 10
   },
  monthCellTextNoData: { color: colors.textMuted },

  monthDots: { marginTop: 6, flexDirection: 'row', gap: 3 },
  dot: { width: 4, height: 4, borderRadius: 999 },

  bigCard: {
    marginTop: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
  },
  bigCardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  bigIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigIcon: { width: 16, height: 16, tintColor: '#FFFFFF' },
  bigHeadText: { color: colors.textMuted, fontSize: 13, fontWeight: '900' },

  bigGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  bigItem: {
    width: '48%',
    backgroundColor: colors.bgIcon,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 14,
    padding: 12,
  },
  bigValue: { color: colors.text, fontSize: 18, fontWeight: '900' },
  bigLabel: { marginTop: 6, color: colors.textMuted, fontSize: 12, fontWeight: '800' },

  hlRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hlEmojiWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hlEmoji: { fontSize: 18 },
  hlTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  hlSub: { marginTop: 4, color: colors.textMuted, fontSize: 12, fontWeight: '700' },
});