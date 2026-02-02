// DeleteConfirmationModal.js - Reusable delete confirmation modal
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import CustomModal from './Modal';

export default function DeleteConfirmationModal({
  visible,
  onClose,
  onConfirm,
  title = 'Delete Item',
  message = 'Are you sure you want to delete this item? This action cannot be undone.',
  itemName,
  confirmText = 'Delete',
  cancelText = 'Cancel',
}) {
  const { themeColors } = useTheme();

  return (
    <CustomModal visible={visible} onClose={onClose} title={title}>
      <View style={styles.container}>
        {/* Icon */}
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: themeColors.error + '20' },
          ]}
        >
          <MaterialIcons name="delete-outline" size={48} color={themeColors.error} />
        </View>

        {/* Message */}
        <Text style={[styles.message, { color: themeColors.text }]}>
          {message}
        </Text>

        {itemName && (
          <View
            style={[
              styles.itemNameContainer,
              { backgroundColor: themeColors.backgroundSecondary },
            ]}
          >
            <Text style={[styles.itemName, { color: themeColors.text }]}>
              {itemName}
            </Text>
          </View>
        )}

        {/* Warning */}
        <View style={styles.warningContainer}>
          <MaterialIcons
            name="warning"
            size={20}
            color={themeColors.error}
          />
          <Text style={[styles.warningText, { color: themeColors.textSecondary }]}>
            This action cannot be undone
          </Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              styles.cancelButton,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
            onPress={onClose}
          >
            <Text style={[styles.buttonText, { color: themeColors.text }]}>
              {cancelText}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.confirmButton, { backgroundColor: themeColors.error }]}
            onPress={onConfirm}
          >
            <MaterialIcons name="delete" size={20} color={themeColors.textInverse} />
            <Text style={[styles.buttonText, { color: themeColors.textInverse }]}>
              {confirmText}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </CustomModal>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
  },
  itemNameContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    width: '100%',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  warningText: {
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cancelButton: {},
  confirmButton: {},
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
