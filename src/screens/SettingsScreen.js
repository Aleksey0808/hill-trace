import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ICONS from '../utils/ICONS';

const SettingsScreen = ({ navigation }) => {
  const sections = useMemo(() => ([
    {
      title: 'Settings',
      items: [
        {
          icon: ICONS.edit,
          label: 'Manage Modes',
          description: 'Rename, recolor, reorder',
          onPress: () => navigation.navigate('ManageModes'),
        },
        {
          icon: ICONS.shield,
          label: 'Privacy Policy',
          onPress: () => Linking.openURL('https://games-quantum.click/hilltracker-policy'),
        },
      ],
    },
  ]), [navigation]);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Image source={ICONS.back} style={styles.headerIcon} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Settings</Text>

        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>

            <View style={styles.card}>
              {section.items.map((item, idx) => {
                const isLast = idx === section.items.length - 1;
                return (
                  <TouchableOpacity
                    key={item.label}
                    onPress={item.onPress}
                    activeOpacity={0.85}
                    style={[styles.row, !isLast ? styles.rowDivider : null]}
                  >
                    <View style={styles.rowLeft}>
                      <View style={styles.iconWrap}>
                        <Image source={item.icon} style={styles.itemIcon} />
                      </View>

                      <View style={styles.rowTextWrap}>
                        <Text style={styles.itemLabel}>{item.label}</Text>
                        {item.description ? (
                          <Text style={styles.itemDesc}>{item.description}</Text>
                        ) : null}
                      </View>
                    </View>

                    <Image source={ICONS.chevronRight} style={styles.chevron} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        <View style={{ height: 16 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;

/* ================= STYLES ================= */

const C = {
  bg: '#0A0A0A',
  surface: '#1E293980',
  surface2: '#1E293980',
  border: '#A78BFA59',
  borderSoft: '#FFFFFF14',
  text: '#FFFFFF',
  textMuted: '#FFFFFF8C',
  accentSoft: '#2B7FFF',
  accentBorder: '#2B7FFF',
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },

  header: {
    backgroundColor: C.surface2,
    borderBottomWidth: 1,
    borderBottomColor: C.borderSoft,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.accentSoft,
    borderWidth: 1,
    borderColor: C.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    width: 18,
    height: 18,
    tintColor: '#FFFFFFE6',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    color: C.text,
    fontWeight: '900',
  },

  content: {
    padding: 16,
    paddingBottom: 24,
  },

  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 13,
    color: C.textMuted,
    fontWeight: '800',
    marginBottom: 10,
    paddingHorizontal: 6,
  },

  card: {
    backgroundColor: C.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },

  row: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF12',
  },

  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },

  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.accentSoft,
    borderWidth: 1,
    borderColor: C.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIcon: {
    width: 18,
    height: 18,
    tintColor: C.text,
  },

  rowTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  itemLabel: {
    color: C.text,
    fontSize: 15,
    fontWeight: '800',
  },
  itemDesc: {
    marginTop: 4,
    color: C.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },

  chevron: {
    width: 18,
    height: 18,
    tintColor: C.textMuted,
  },
});