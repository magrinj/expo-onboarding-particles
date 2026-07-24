import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

import { SCREEN_WIDTH, SLIDES } from "../constants";

interface PageDotsProps {
  scrollX: SharedValue<number>;
  onSelect: (index: number) => void;
}

export function PageDots({ scrollX, onSelect }: PageDotsProps) {
  return (
    <View style={styles.row} pointerEvents="box-none">
      {SLIDES.map((_, index) => (
        <Dot key={index} index={index} scrollX={scrollX} onPress={() => onSelect(index)} />
      ))}
    </View>
  );
}

interface DotProps {
  index: number;
  scrollX: SharedValue<number>;
  onPress: () => void;
}

function Dot({ index, scrollX, onPress }: DotProps) {
  const style = useAnimatedStyle(() => {
    const distance = Math.abs(scrollX.value / SCREEN_WIDTH - index);
    return {
      width: interpolate(distance, [0, 1], [26, 8], Extrapolation.CLAMP),
      opacity: interpolate(distance, [0, 1], [1, 0.35], Extrapolation.CLAMP),
    };
  });

  return (
    <Pressable testID={`dot-${index}`} onPress={onPress} hitSlop={10}>
      <Animated.View style={[styles.dot, style]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    position: "absolute",
    bottom: 44,
    width: SCREEN_WIDTH,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
  },
});
