import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withRepeat,
} from 'react-native-reanimated';

export type OwlEmotion =
  | 'happy'
  | 'thinking'
  | 'surprised'
  | 'sleepy'
  | 'celebrating'
  | 'hopeful';

interface OwlProps {
  emotion: OwlEmotion;
  size?: number;
}

const OWL_IMAGES: Record<OwlEmotion, any> = {
  happy: require('../../assets/images/owl_happy.png'),
  thinking: require('../../assets/images/owl_thinking.png'),
  surprised: require('../../assets/images/owl_surprised.png'),
  sleepy: require('../../assets/images/owl_sleepy.png'),
  celebrating: require('../../assets/images/owl_celebrating.png'),
  hopeful: require('../../assets/images/owl_hopeful.png'),
};

export const Owl: React.FC<OwlProps> = ({ emotion, size = 72 }) => {
  const bounceY = useSharedValue(0);

  React.useEffect(() => {
    if (emotion === 'celebrating') {
      bounceY.value = withRepeat(
        withSequence(withTiming(-12, { duration: 180 }), withTiming(0, { duration: 180 })),
        6,
        true
      );
    } else if (emotion === 'surprised') {
      bounceY.value = withSequence(
        withTiming(-8, { duration: 120 }),
        withTiming(0, { duration: 140 })
      );
    } else {
      bounceY.value = withTiming(0, { duration: 150 });
    }
  }, [emotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounceY.value }],
  }));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={[{ width: size, height: size }, animatedStyle]}>
        <Image
          source={OWL_IMAGES[emotion] || OWL_IMAGES.happy}
          style={styles.image}
          contentFit="contain"
          transition={200}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
