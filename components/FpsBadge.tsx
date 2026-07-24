import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFrameCallback, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const SAMPLE_INTERVAL_MS = 500;

function useJsFps() {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    const counter = { frames: 0, since: performance.now(), raf: 0 };
    const loop = () => {
      counter.frames += 1;
      const now = performance.now();
      if (now - counter.since >= SAMPLE_INTERVAL_MS) {
        setFps(Math.min(60, Math.round((counter.frames * 1000) / (now - counter.since))));
        counter.frames = 0;
        counter.since = now;
      }
      counter.raf = requestAnimationFrame(loop);
    };
    counter.raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(counter.raf);
  }, []);

  return fps;
}

function useUiFps() {
  const [fps, setFps] = useState(0);
  const frames = useSharedValue(0);
  const since = useSharedValue(0);

  useFrameCallback((info) => {
    if (since.value === 0) {
      since.value = info.timestamp;
    }
    frames.value += 1;
    const elapsed = info.timestamp - since.value;
    if (elapsed >= SAMPLE_INTERVAL_MS) {
      const value = Math.min(60, Math.round((frames.value * 1000) / elapsed));
      frames.value = 0;
      since.value = info.timestamp;
      scheduleOnRN(setFps, value);
    }
  });

  return fps;
}

export function FpsBadge() {
  const jsFps = useJsFps();
  const uiFps = useUiFps();

  return (
    <View style={styles.badge} pointerEvents="none">
      <Text style={styles.label}>
        UI <Text style={styles.value}>{uiFps}</Text> JS <Text style={styles.value}>{jsFps}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: 62,
    right: 16,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderColor: "rgba(255,255,255,0.12)",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  label: { color: "rgba(255,255,255,0.45)", fontSize: 11, fontVariant: ["tabular-nums"] },
  value: { color: "rgba(255,255,255,0.95)", fontWeight: "600" },
});
