import React, { useEffect } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '../theme/colors';

interface TileProps {
  value: number; // 0..k-1
  k: number;
  isHinted: boolean;
  size: number;
  onPress: () => void;
  disabled?: boolean;
}

const IMAGES = {
  unlit: require('../../assets/images/house_unlit.png'),
  warm: require('../../assets/images/house_lit_warm.png'),
  coral: require('../../assets/images/house_lit_coral.png'),
  mint: require('../../assets/images/house_lit_mint.png'),
  lavender: require('../../assets/images/house_lit_lavender.png'),
};

export const Tile: React.FC<TileProps> = ({
  value,
  k,
  isHinted,
  size,
  onPress,
  disabled = false,
}) => {
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);

  // Trigger squash and stretch animation on value change
  useEffect(() => {
    scaleX.value = withSequence(
      withTiming(1.18, { duration: 90 }),
      withTiming(0.92, { duration: 90 }),
      withTiming(1.0, { duration: 110 })
    );
    scaleY.value = withSequence(
      withTiming(0.85, { duration: 90 }),
      withTiming(1.08, { duration: 90 }),
      withTiming(1.0, { duration: 110 })
    );
  }, [value]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: scaleX.value }, { scaleY: scaleY.value }],
  }));

  // Resolve tile image
  let imageSource = IMAGES.unlit;
  const isLit = value === k - 1;

  if (k === 2) {
    imageSource = value === 1 ? IMAGES.warm : IMAGES.unlit;
  } else {
    // k = 3
    if (value === 0) imageSource = IMAGES.unlit;
    else if (value === 1) imageSource = IMAGES.coral;
    else imageSource = IMAGES.warm;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.container,
        {
          width: size,
          height: size,
        },
      ]}
    >
      {/* Glow Halo behind lit tile */}
      {isLit && (
        <View
          style={[
            styles.glowHalo,
            {
              width: size * 0.9,
              height: size * 0.9,
              borderRadius: (size * 0.9) / 2,
            },
          ]}
        />
      )}

      {/* Hint ring indicator */}
      {isHinted && (
        <View
          style={[
            styles.hintRing,
            {
              width: size + 6,
              height: size + 6,
              borderRadius: 14,
            },
          ]}
        />
      )}

      <Animated.View style={[styles.inner, animatedStyle]}>
        <Image
          source={imageSource}
          style={styles.image}
          contentFit="contain"
          transition={150}
        />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowHalo: {
    position: 'absolute',
    backgroundColor: Colors.activeGlow,
    shadowColor: Colors.tileGlow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 6,
  },
  hintRing: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: Colors.hintHighlight,
    shadowColor: Colors.hintHighlight,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 8,
  },
  inner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
