import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

import { SCREEN_HEIGHT, SCREEN_WIDTH, SLIDES } from "../constants";

interface SlideProps {
  index: number;
  scrollX: SharedValue<number>;
}

export function Slide({ index, scrollX }: SlideProps) {
  const slide = SLIDES[index];
  const style = useAnimatedStyle(() => {
    const p = scrollX.value / SCREEN_WIDTH - index;
    return {
      opacity: interpolate(p, [-0.6, 0, 0.6], [0, 1, 0], Extrapolation.CLAMP),
      transform: [{ translateX: p * -36 }],
    };
  });

  return (
    <View style={styles.slide}>
      <Animated.View style={[styles.textBlock, style]}>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
        {index === SLIDES.length - 1 && <GetStartedButton scrollX={scrollX} />}
      </Animated.View>
    </View>
  );
}

function GetStartedButton({ scrollX }: { scrollX: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const p = scrollX.value / SCREEN_WIDTH;
    return {
      opacity: interpolate(p, [1.5, 2], [0, 1], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(p, [1.5, 2], [28, 0], Extrapolation.CLAMP) }],
    };
  });

  return (
    <Animated.View style={style}>
      <Pressable
        testID="get-started"
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={() => {}}
      >
        <Text style={styles.buttonText}>Get started</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slide: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: "flex-end",
  },
  textBlock: {
    height: SCREEN_HEIGHT * 0.36,
    paddingHorizontal: 36,
    paddingTop: 24,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
    letterSpacing: 0.3,
    marginBottom: 14,
  },
  subtitle: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 17,
    lineHeight: 25,
  },
  button: {
    marginTop: 32,
    alignSelf: "flex-start",
    backgroundColor: "#FF4D6D",
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 28,
  },
  buttonPressed: { opacity: 0.85 },
  buttonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "600" },
});
