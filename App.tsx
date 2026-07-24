import { StatusBar } from "expo-status-bar";
import { useRef } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";

import { FpsBadge } from "./components/FpsBadge";
import { PageDots } from "./components/PageDots";
import { ParticleField } from "./components/ParticleField";
import { Slide } from "./components/Slide";
import { BACKGROUND_COLOR, SCREEN_WIDTH, SHOW_FPS, SLIDES } from "./constants";

export default function App() {
  const scrollX = useSharedValue(0);
  const progress = useDerivedValue(() => scrollX.value / SCREEN_WIDTH);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });
  const pagerRef = useRef<Animated.ScrollView>(null);

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <ParticleField progress={progress} />
      <Animated.ScrollView
        ref={pagerRef}
        testID="onboarding-pager"
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {SLIDES.map((_, index) => (
          <Slide key={index} index={index} scrollX={scrollX} />
        ))}
      </Animated.ScrollView>
      {SHOW_FPS && <FpsBadge />}
      <PageDots
        scrollX={scrollX}
        onSelect={(index) =>
          pagerRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true })
        }
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BACKGROUND_COLOR },
});
