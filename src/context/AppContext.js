import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * MODE shape example:
 * { id, label, iconName, color, color, isDefault, isCustom, isDisabled }
 *
 * TRACKING SESSION:
 * { id, modeId, modeName, startTime, endTime?, duration, date }
 *
 * DAY DATA:
 * { date, sessions, totalTime, modeBreakdown }
 *
 * SETTINGS:
 * { theme, accentColor, notifications, autoStop, autoStopMinutes }
 */

export const defaultModes = [
  { id: 'work', label: 'Work', iconName: 'Briefcase', color: '#3B82F6', isDefault: true, isDisabled: false },
  { id: 'rest', label: 'Rest', iconName: 'Coffee', color: '#A855F7', isDefault: true, isDisabled: false },
  { id: 'social', label: 'Social', iconName: 'Users', color: '#EC4899', isDefault: true, isDisabled: false },
  { id: 'walk', label: 'Walk', iconName: 'Footprints', color: '#14B8A6', isDefault: true, isDisabled: false },
  { id: 'food', label: 'Food', iconName: 'UtensilsCrossed', color: '#F97316', isDefault: true, isDisabled: false },
  { id: 'study', label: 'Study', iconName: 'BookOpen', color: '#6366F1', isDefault: true, isDisabled: false },
  { id: 'sleep', label: 'Sleep', iconName: 'Moon', color: '#64748B', isDefault: true, isDisabled: false },
];

const STORAGE_KEYS = {
  CUSTOM_MODES: 'daytraceCustomModes',
  DISABLED_MODES: 'daytraceDisabledModes',
  TRACKING_HISTORY: 'daytraceTrackingHistory',
  CURRENT_SESSION: 'daytraceCurrentSession',
  SETTINGS: 'daytraceSettings',
  ONBOARDED: 'daytraceOnboarded',
};

const defaultSettings = {
  theme: 'neon', // 'neon' | 'minimal'
  accentColor: 'purple',
  notifications: true,
  autoStop: false,
  autoStopMinutes: 60,
};

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [customModes, setCustomModes] = useState([]);
  const [disabledModes, setDisabledModes] = useState([]);
  const [modes, setModes] = useState(defaultModes);

  const [currentSession, setCurrentSession] = useState(null);
  const [isTracking, setIsTracking] = useState(false);

  const [trackingHistory, setTrackingHistory] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [hasOnboarded, setHasOnboarded] = useState(false);

  // важно: чтобы на первом рендере не перетереть хранилище пустыми стейтами
  const hydratedRef = useRef(false);

  // ============ helpers ============
  const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const safeJsonParse = (raw, fallback) => {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  };

  const getModeById = (id) => modes.find(m => m.id === id);

  // ============ build modes (default - disabled + custom) ============
  useEffect(() => {
    const defaultsWithDisabled = defaultModes.map(m => ({
      ...m,
      isDisabled: disabledModes.includes(m.id),
    }));

    const normalizedCustom = customModes.map(m => ({
      ...m,
      isCustom: true,
      isDisabled: disabledModes.includes(m.id),
    }));

    setModes([...defaultsWithDisabled, ...normalizedCustom]);
  }, [customModes, disabledModes]);

  // ============ load all ============
  const loadAllData = async () => {
    try {
      const [
        customModesRaw,
        disabledModesRaw,
        currentSessionRaw,
        historyRaw,
        settingsRaw,
        onboardedRaw,
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.CUSTOM_MODES),
        AsyncStorage.getItem(STORAGE_KEYS.DISABLED_MODES),
        AsyncStorage.getItem(STORAGE_KEYS.CURRENT_SESSION),
        AsyncStorage.getItem(STORAGE_KEYS.TRACKING_HISTORY),
        AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED),
      ]);

      const loadedCustom = safeJsonParse(customModesRaw, []);
      const loadedDisabled = safeJsonParse(disabledModesRaw, []);
      const loadedHistory = safeJsonParse(historyRaw, []);
      const loadedSettings = safeJsonParse(settingsRaw, defaultSettings);

      setCustomModes(loadedCustom);
      setDisabledModes(loadedDisabled);
      setTrackingHistory(Array.isArray(loadedHistory) ? loadedHistory : []);
      setSettings({ ...defaultSettings, ...(loadedSettings || {}) });
      setHasOnboarded(!!onboardedRaw);

      // restore current session (if app was closed during tracking)
      if (currentSessionRaw) {
        const session = safeJsonParse(currentSessionRaw, null);
        if (session && session.startTime && session.modeId) {
          setCurrentSession(session);
          setIsTracking(true);
        } else {
          await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
          setCurrentSession(null);
          setIsTracking(false);
        }
      } else {
        setCurrentSession(null);
        setIsTracking(false);
      }

      hydratedRef.current = true;
    } catch (e) {
      console.log('Confirm: loadAllData error:', e);
      hydratedRef.current = true;
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // reload when app becomes active (аналог window focus)
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        loadAllData();
      }
    });
    return () => sub.remove();
  }, []);

  const refreshData = async () => {
    await loadAllData();
  };

  // ============ persist blocks (only after hydrate) ============
  useEffect(() => {
    if (!hydratedRef.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_MODES, JSON.stringify(customModes)).catch(() => {});
  }, [customModes]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.DISABLED_MODES, JSON.stringify(disabledModes)).catch(() => {});
  }, [disabledModes]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.TRACKING_HISTORY, JSON.stringify(trackingHistory)).catch(() => {});
  }, [trackingHistory]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)).catch(() => {});
  }, [settings]);

  // ============ modes management ============
  const addMode = async (mode) => {
    const newMode = {
      ...mode,
      id: `custom-${Date.now()}`,
      isCustom: true,
    };

    const updated = [...customModes, newMode];
    setCustomModes(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_MODES, JSON.stringify(updated));
  };

  const updateMode = async (id, updates) => {
    const updated = customModes.map(m => (m.id === id ? { ...m, ...updates } : m));
    setCustomModes(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_MODES, JSON.stringify(updated));
  };

  const deleteMode = async (id) => {
    const updated = customModes.filter(m => m.id !== id);
    setCustomModes(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_MODES, JSON.stringify(updated));
  };

  const toggleModeDisabled = async (id) => {
    let updated;
    if (disabledModes.includes(id)) {
      updated = disabledModes.filter(x => x !== id);
    } else {
      updated = [...disabledModes, id];
    }
    setDisabledModes(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.DISABLED_MODES, JSON.stringify(updated));
  };

  // ============ tracking tick (live duration) ============
  const liveDuration = useMemo(() => {
    if (!currentSession?.startTime) return 0;
    const start = new Date(currentSession.startTime).getTime();
    const now = Date.now();
    return Math.max(0, Math.floor((now - start) / 1000));
  }, [currentSession]);

  // keep a "ticker" while tracking so UI updates each second
  useEffect(() => {
    if (!isTracking || !currentSession) return;

    const id = setInterval(() => {
      // просто триггерим обновление через setCurrentSession (не меняя данных)
      setCurrentSession(prev => (prev ? { ...prev } : prev));
    }, 1000);

    return () => clearInterval(id);
  }, [isTracking, currentSession]);

  const startTracking = async (modeId) => {
    const mode = getModeById(modeId);
    if (!mode) return;

    // stop old session first (если надо)
    if (currentSession) {
      await stopTracking();
    }

    const now = new Date();
    const session = {
      id: `session-${Date.now()}`,
      modeId: mode.id,
      modeName: mode.label,
      startTime: now.toISOString(),
      duration: 0,
      date: formatDate(now),
    };

    setCurrentSession(session);
    setIsTracking(true);
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(session));
  };

  const addSessionToHistory = async (session) => {
    const dateKey = session.date;
    const updated = [...trackingHistory];

    const idx = updated.findIndex(d => d.date === dateKey);

    if (idx >= 0) {
      const day = { ...updated[idx] };
      const sessions = Array.isArray(day.sessions) ? [...day.sessions, session] : [session];

      const modeBreakdown = { ...(day.modeBreakdown || {}) };
      modeBreakdown[session.modeId] = (modeBreakdown[session.modeId] || 0) + session.duration;

      const totalTime = (day.totalTime || 0) + session.duration;

      updated[idx] = { ...day, sessions, modeBreakdown, totalTime };
    } else {
      updated.push({
        date: dateKey,
        sessions: [session],
        totalTime: session.duration,
        modeBreakdown: { [session.modeId]: session.duration },
      });
    }

    // newest first
    updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setTrackingHistory(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.TRACKING_HISTORY, JSON.stringify(updated));
  };

  const stopTracking = async () => {
    if (!currentSession) return;

    const now = new Date();
    const start = new Date(currentSession.startTime);
    const duration = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 1000));

    const completedSession = {
      ...currentSession,
      endTime: now.toISOString(),
      duration,
    };

    await addSessionToHistory(completedSession);

    setCurrentSession(null);
    setIsTracking(false);
    await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
  };

  // ============ history queries ============
  const getDayData = (date) => trackingHistory.find(d => d.date === date);

  const getWeekData = (startDate) => {
    const start = new Date(startDate);
    const out = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = formatDate(d);
      const found = getDayData(key);

      out.push(
        found || {
          date: key,
          sessions: [],
          totalTime: 0,
          modeBreakdown: {},
        }
      );
    }

    return out;
  };

  const getMonthData = (year, month) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const out = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      const key = formatDate(d);
      const found = getDayData(key);

      out.push(
        found || {
          date: key,
          sessions: [],
          totalTime: 0,
          modeBreakdown: {},
        }
      );
    }

    return out;
  };

  // ============ settings ============
  const updateSettings = async (updates) => {
    const next = { ...settings, ...updates };
    setSettings(next);
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next));
  };

  // ============ onboarding ============
  const completeOnboarding = async () => {
    setHasOnboarded(true);
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
  };

  const value = {
    // Modes
    modes,
    customModes,
    addMode,
    updateMode,
    deleteMode,
    toggleModeDisabled,
    getModeById,
    disabledModes,

    // Tracking
    currentSession,
    startTracking,
    stopTracking,
    isTracking,
    liveDuration, // полезно для UI таймера

    // History
    trackingHistory,
    getDayData,
    getWeekData,
    getMonthData,

    // Settings
    settings,
    updateSettings,

    // Onboarding
    hasOnboarded,
    completeOnboarding,

    // Utility
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
};

export default AppContext;