import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import ICONS from '../utils/ICONS';

const ManageModesScreen = ({ navigation }) => {
  const {
    modes,
    addMode,
    deleteMode,
    toggleModeDisabled,
    updateMode,
    disabledModes
    // getModeById,
  } = useApp();

  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const onAdd = () => {
    navigation.navigate('CreateMode'); // если у тебя другой route — поменяй
  };

  const onEdit = (modeId) => {
    navigation.navigate('CreateMode', { modeId });
  };

  const sortedModes = useMemo(() => {
    // дефолтные сверху, потом кастомные; disabled подсвечиваем
    const list = Array.isArray(modes) ? [...modes] : [];
    list.sort((a, b) => {
      const aDef = a.isDefault ? 0 : 1;
      const bDef = b.isDefault ? 0 : 1;
      if (aDef !== bDef) return aDef - bDef;
      return (a.label || '').localeCompare(b.label || '');
    });
    return list;
  }, [modes, disabledModes]);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Image source={ICONS.back} style={styles.headerIcon} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Manage Modes</Text>

        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Add Mode */}
        <TouchableOpacity onPress={onAdd} activeOpacity={0.9} style={styles.addBtn}>
          <Image source={ICONS.plus} style={styles.addIcon} />
          <Text style={styles.addText}>Add New Mode</Text>
        </TouchableOpacity>

        {/* Modes */}
        <View style={{ gap: 12 }}>
          {sortedModes.map((mode) => {
            const isDisabled = !!mode.isDisabled;
            const isDefault = !!mode.isDefault;
            // console.log('mode', mode.isDisabled)
            return (
              <View key={mode.id} style={[styles.card, isDisabled ? styles.cardDisabled : null]}>
                <View style={styles.row}>
                  {/* Grip */}
                  <TouchableOpacity onPress={() => toggleModeDisabled(mode.id)} activeOpacity={0.9} style={styles.gripWrap}>
                    {mode.isDisabled &&
                      <Image source={ICONS.disable} style={styles.gripIcon} />
                    }
                  </TouchableOpacity>

                  {/* Icon bubble (локальные иконки для mode тоже можно сделать через мапу) */}
                  <View style={styles.modeIconWrap}>
                    {/* Если захочешь — подставим картинку по iconName */}
                    {/* <Text style={styles.modeIconFallback}>★</Text> */}
                    {/* <Image source={mode.icon} /> */}
                    <Image source={mode.isDefault ? ICONS[mode.iconName] : mode.icon} />
                  </View>

                  {/* Info */}
                  <View style={styles.info}>
                    <Text style={styles.label} numberOfLines={1}>
                      {mode.label}
                    </Text>

                    <View style={styles.metaRow}>
                      <View style={[styles.dot, { backgroundColor: mode.solidColor || '#E24AE6' }]} />
                      <Text style={styles.metaText}>
                        {isDefault ? 'Default' : 'Custom'}
                      </Text>
                    </View>
                  </View>

                  {/* Actions */}
                  <View style={styles.actions}>
                        <TouchableOpacity
                          onPress={() => onEdit(mode.id)}
                          style={styles.iconBtn}
                          activeOpacity={0.85}
                        >
                          <Image source={ICONS.edit} style={styles.icon} />
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => setDeleteConfirm(mode.id)}
                          style={[styles.iconBtn, styles.iconBtnDanger]}
                          activeOpacity={0.85}
                        >
                          <Image source={ICONS.trash} style={[styles.icon, styles.iconDanger]} />
                        </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Delete Confirm */}
      <Modal transparent visible={!!deleteConfirm} animationType='fade'>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Delete Mode?</Text>
            <Text style={styles.modalText}>
              This action cannot be undone. The mode will be permanently removed.
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setDeleteConfirm(null)}
                style={styles.modalCancel}
                activeOpacity={0.9}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  deleteMode(deleteConfirm);
                  setDeleteConfirm(null);
                }}
                style={styles.modalDelete}
                activeOpacity={0.9}
              >
                <Text style={styles.modalDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ManageModesScreen;

/* ================= STYLES ================= */

const C = {
  bg: '#0A0A0A',
  header: '#0B0738',
  surface: '#0E0B3F',
  border: '#A78BFA59',
  borderSoft: '#FFFFFF14',
  text: '#FFFFFF',
  textMuted: '#FFFFFF8C',
  accent: '#E24AE6',
  accentSoft: '#E24AE624',
  accentBorder: '#E24AE659',
  danger: '#FF3B30',
  dangerSoft: '#FF3B3024',
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },

  header: {
    backgroundColor: C.header,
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
  headerIcon: { width: 18, height: 18, tintColor: '#FFFFFFE6' },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    color: C.text,
    fontWeight: '900',
  },

  content: { flex: 1, padding: 16 },

  addBtn: {
    height: 56,
    borderRadius: 16,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  addIcon: { width: 18, height: 18, tintColor: '#FFFFFF' },
  addText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },

  card: {
    backgroundColor: C.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
  },
  cardDisabled: {
    opacity: 0.5,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  gripWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFFFFF12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gripIcon: {
    width: 16,
    height: 16,
    tintColor: C.textMuted,
  },

  modeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.accentSoft,
    borderWidth: 1,
    borderColor: C.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeIconFallback: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },

  info: { flex: 1, minWidth: 0 },
  label: { color: C.text, fontSize: 15, fontWeight: '900' },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  dot: { width: 10, height: 10, borderRadius: 999 },
  metaText: { color: C.textMuted, fontSize: 12, fontWeight: '800' },

  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  toggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  toggleBtnDisable: {
    backgroundColor: '#FFFFFF12',
    borderColor: '#FFFFFF24',
  },
  toggleBtnEnable: {
    backgroundColor: '#22C55E24',
    borderColor: '#22C55E59',
  },
  toggleText: { fontSize: 12, fontWeight: '900' },
  toggleTextDisable: { color: C.textMuted },
  toggleTextEnable: { color: '#22C55E' },

  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.accentSoft,
    borderWidth: 1,
    borderColor: C.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnDanger: {
    backgroundColor: C.dangerSoft,
    borderColor: '#FF3B3059',
  },
  icon: { width: 16, height: 16, tintColor: C.accent },
  iconDanger: { tintColor: C.danger },

  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000099',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modal: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: C.header,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
  },
  modalTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: '900',
  },
  modalText: {
    color: C.textMuted,
    marginTop: 8,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalCancel: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: '#FFFFFF1F',
    alignItems: 'center',
  },
  modalCancelText: { color: C.textMuted, fontSize: 14, fontWeight: '900' },

  modalDelete: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: C.danger,
    alignItems: 'center',
  },
  modalDeleteText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
});