import React from 'react';
import { StyleSheet, Pressable, Text, ViewStyle, StyleProp } from 'react-native';
import { Image } from 'expo-image';
import { Colors } from '../theme/colors';
import { Layout } from '../theme/layout';

interface IconButtonProps {
  icon?: any;
  label?: string;
  badge?: number | string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  badge,
  onPress,
  disabled = false,
  style,
}) => {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.buttonPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      {icon && <Image source={icon} style={styles.icon} contentFit="contain" />}
      {label && <Text style={styles.label}>{label}</Text>}
      {badge !== undefined && (
        <Text style={styles.badgeText}>{badge}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.buttonBg,
    borderRadius: Layout.borderRadius.md,
    paddingHorizontal: Layout.spacing.md,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 217, 142, 0.2)',
  },
  buttonPressed: {
    backgroundColor: Colors.buttonBgActive,
    transform: [{ scale: 0.96 }],
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  icon: {
    width: 26,
    height: 26,
  },
  label: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  badgeText: {
    color: Colors.tileGlow,
    fontSize: 14,
    fontWeight: '700',
  },
});
