import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import ICONS from '../utils/ICONS';

const availableIcons = [
  { name: 'Briefcase', src: ICONS.Briefcase },
  { name: 'Coffee', src: ICONS.Coffee },
  { name: 'Users', src: ICONS.Users },
  { name: 'Footprints', src: ICONS.Footprints },
  { name: 'UtensilsCrossed', src: ICONS.UtensilsCrossed },
  { name: 'BookOpen', src: ICONS.BookOpen },
  { name: 'Moon', src: ICONS.Moon },
  { name: 'Dumbbell', src: ICONS.Dumbbell },
  { name: 'Heart', src: ICONS.Heart },
  { name: 'Music', src: ICONS.Music },
  { name: 'Gamepad2', src: ICONS.Gamepad2 },
  { name: 'Bike', src: ICONS.Bike },
  { name: 'ShoppingBag', src: ICONS.ShoppingBag },
  { name: 'Smartphone', src: ICONS.Smartphone },
  { name: 'Tv', src: ICONS.Tv },
  { name: 'Plane', src: ICONS.Plane },
  { name: 'Car', src: ICONS.Car },
  { name: 'Home', src: ICONS.Home },
  { name: 'Sparkles', src: ICONS.Sparkles },
  { name: 'Zap', src: ICONS.Zap },
  { name: 'Target', src: ICONS.Target },
  { name: 'PenTool', src: ICONS.PenTool },
  { name: 'Palette', src: ICONS.Palette },
  { name: 'Camera', src: ICONS.Camera },
];

// ✅ Цвета (solid + “name”), градиент строкой сохраняем как значение (как у тебя в веб-версии)
const colorOptions = [
  { name: 'Blue', solidColor: '#3B82F6' },
  { name: 'Purple', solidColor: '#A855F7' },
  { name: 'Pink', solidColor: '#EC4899' },
  { name: 'Teal', solidColor: '#14B8A6' },
  { name: 'Orange', solidColor: '#F97316' },
  { name: 'Indigo', solidColor: '#6366F1' },
  { name: 'Green', solidColor: '#22C55E' },
  { name: 'Red', solidColor: '#EF4444' },
  { name: 'Yellow', solidColor: '#EAB308' },
  { name: 'Cyan', solidColor: '#06B6D4' },
];

const HEADER_ICONS = {
  back: require('../../assets/back.png'),
  check: require('../../assets/check.png'),
};

const CreateModeScreen = ({ navigation, route }) => {
  const { addMode, modes, updateMode } = useApp();
  const modeId = route?.params?.modeId || null
  // console.log(modes)

  const existingMode = useMemo(() => {
    if (!modeId) return null;
    
    return modes.find(p => p.id === modeId) || null;
  }, [modeId, modes]);

  console.log('existingMode', existingMode) 

  const [modeName, setModeName] = useState(existingMode ? existingMode.label : '');
  const [selectedIcon, setSelectedIcon] = useState(existingMode ? existingMode.icon : availableIcons[0].src);
  const [selectedColor, setSelectedColor] = useState(existingMode ? existingMode.color : colorOptions[0].solidColor);
  // console.log('selectedIcon', selectedIcon)

  const canSave = useMemo(() => modeName.trim().length > 0, [modeName]);

  const handleSave = async () => {
    const name = modeName.trim();
    if (!name) {
      Alert.alert('Error', 'Please enter a mode name');
      return;
    }

    try {
      if (modeId && existingMode) {
        // редактирование
        await updateMode(modeId, {
          label: name,
          icon: selectedIcon,
          color: selectedColor,
          isDefault: existingMode.isDefault,
          isDisabled: existingMode.isDisabled,
        });
      } else {
        // создание
        await addMode({
          label: name,
          icon: selectedIcon,
          color: selectedColor,
          isDefault: false,
          isDisabled: false,
        });
      }

      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'Could not save mode');
      console.log('save error:', e);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Image source={HEADER_ICONS.back} style={styles.headerIcon} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create New Mode</Text>

        <TouchableOpacity
          onPress={handleSave}
          disabled={!canSave}
          style={[styles.headerBtn, !canSave ? styles.headerBtnDisabled : null]}
        >
          <Image source={HEADER_ICONS.check} style={styles.headerIcon} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Mode Name */}
        <View style={styles.block}>
          <Text style={styles.label}>Mode Name</Text>
          <TextInput
            value={modeName}
            onChangeText={setModeName}
            placeholder='e.g. Gym'
            placeholderTextColor={stylesVars.textMuted}
            style={styles.input}
            maxLength={20}
          />
        </View>

        {/* Icon Picker */}
        <View style={styles.block}>
          <Text style={styles.label}>Choose Icon</Text>

          <View style={styles.gridIcons}>
            {availableIcons.map((item) => {
              const isSelected = item.src === selectedIcon;
              console.log('item', selectedIcon)
              return (
                <TouchableOpacity
                  key={item.name}
                  onPress={() => setSelectedIcon(item.src)}
                  style={[styles.iconCell, isSelected ? styles.iconCellActive : null]}
                  activeOpacity={0.9}
                >
                  <View style={[styles.iconBadge, { borderColor: isSelected ? selectedColor : stylesVars.border }]}>
                    <Image source={item.src} style={styles.iconImg} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Color Picker */}
        <View style={styles.block}>
          <Text style={styles.label}>Choose Color</Text>

          <View style={styles.gridColors}>
            {colorOptions.map((c) => {
              const isSelected = c.solidColor === selectedColor;
                // console.log('c', c)
              return (
                <TouchableOpacity
                  key={c.name}
                  onPress={() => setSelectedColor(c.solidColor)}
                  style={[
                    styles.colorCell,
                    { backgroundColor: c.solidColor },
                    isSelected ? styles.colorCellActive : null,
                  ]}
                  activeOpacity={0.9}
                >
                  {isSelected ? (
                    <View style={styles.colorCheckWrap}>
                      <Image source={HEADER_ICONS.check} style={styles.colorCheckIcon} />
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Preview */}
        <View style={styles.block}>
          <Text style={styles.label}>Preview</Text>

          <View style={styles.previewCard}>
            <Text style={styles.previewHint}>How it will appear on Home screen:</Text>

            <View style={styles.previewModeCard}>
              <View style={[styles.previewGlow, { backgroundColor: `${selectedColor}33` }]} />

              <View style={styles.previewInner}>
                <View style={[styles.previewIconWrap, { backgroundColor: `${selectedColor}22`, borderColor: `${selectedColor}88` }]}>
                  {/* <Image source={selectedIcon} style={styles.previewIcon} /> */}
                  <Image source={existingMode.isDefault ? ICONS[existingMode.iconName] : selectedIcon} />
                </View>

                <Text style={styles.previewTitle}>{modeName.trim() || 'Mode Name'}</Text>
                <Text style={styles.previewSub}>Custom mode</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSave}
          disabled={!canSave}
          style={[styles.saveBtn, !canSave ? styles.saveBtnDisabled : null]}
          activeOpacity={0.9}
        >
          <Text style={styles.saveText}>Save Mode</Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default CreateModeScreen;

/* ================= STYLES ================= */

const stylesVars = {
  bg: '#0A0A0A',
  surface: '#1E293980',
  surface2: '#1E293980',
  border: '#A78BFA59',
  text: '#FFFFFF',
  textMuted: '#FFFFFF8C',
  accent: '#E24AE6',
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: stylesVars.bg,
  },

  header: {
    backgroundColor: stylesVars.surface2,
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF14',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#E24AE614',
    borderWidth: 1,
    borderColor: '#E24AE633',
  },
  headerBtnDisabled: {
    opacity: 0.45,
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
    color: stylesVars.text,
    fontWeight: '800',
  },

  content: {
    padding: 16,
    paddingBottom: 24,
  },

  block: {
    marginBottom: 16,
  },
  label: {
    color: stylesVars.textMuted,
    fontSize: 13,
    marginBottom: 10,
    fontWeight: '700',
  },

  input: {
    backgroundColor: stylesVars.surface,
    borderWidth: 1,
    borderColor: stylesVars.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: stylesVars.text,
    fontWeight: '700',
  },

  gridIcons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconCell: {
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: stylesVars.surface,
    borderWidth: 1,
    borderColor: stylesVars.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCellActive: {
    borderColor: stylesVars.accent,
    backgroundColor: '#E24AE61A',
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF0A',
  },
  iconImg: {
    width: 20,
    height: 20,
    tintColor: '#FFFFFFE6',
  },

  gridColors: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  colorCell: {
    width: 55,
    height: 55,
    aspectRatio: 1,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF14',
    overflow: 'hidden',
  },
  colorCellActive: {
    borderColor: '#FFFFFFCC',
  },
  colorCheckWrap: {
    flex: 1,
    backgroundColor: '#00000033',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorCheckIcon: {
    width: 18,
    height: 18,
    tintColor: '#FFFFFF',
  },

  previewCard: {
    backgroundColor: stylesVars.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: stylesVars.border,
    alignItems: 'center',
    justifyContent: 'center'
  },
  previewHint: {
    color: stylesVars.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '700',
  },
  previewModeCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#FFFFFF1A',
    backgroundColor: '#0A0833',
    // overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  },
  previewGlow: {
    position: 'absolute',
    // left: -30,
    // top: -30,
    width: 180,
    height: 180,
    borderRadius: 999,
  },
  previewInner: {
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  previewIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewIcon: {
    width: 26,
    height: 26,
    tintColor: '#FFFFFF',
  },
  previewTitle: {
    color: stylesVars.text,
    fontSize: 16,
    fontWeight: '900',
  },
  previewSub: {
    color: stylesVars.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },

  saveBtn: {
    marginTop: 6,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: stylesVars.accent,
  },
  saveBtnDisabled: {
    opacity: 0.55,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
});