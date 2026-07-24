import {
  Atlas,
  BlendColor,
  Canvas,
  Fill,
  Group,
  Paint,
  RadialGradient,
  Rect,
  Skia,
  interpolateColors,
  useClock,
  useRSXformBuffer,
} from "@shopify/react-native-skia";
import { useMemo } from "react";
import { StyleSheet } from "react-native";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";

import { BACKGROUND_COLOR, SCREEN_HEIGHT, SCREEN_WIDTH, SLIDE_COLORS } from "../constants";
import { PARTICLE_COUNT, SPRITE_SIZE, buildParticles, makeSprite } from "../particles";

interface ParticleFieldProps {
  progress: SharedValue<number>;
}

export function ParticleField({ progress }: ParticleFieldProps) {
  const { shapes, delays, amplitudes, phases, scales, perpendiculars } = useMemo(
    () => buildParticles(SCREEN_WIDTH, SCREEN_HEIGHT),
    [],
  );
  const sprite = useMemo(() => makeSprite(), []);
  const sprites = useMemo(
    () => new Array(PARTICLE_COUNT).fill(Skia.XYWHRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)),
    [],
  );
  const clock = useClock();

  const transforms = useRSXformBuffer(PARTICLE_COUNT, (transform, i) => {
    "worklet";
    const p = Math.min(Math.max(progress.value, 0), 2);
    const segment = p < 1 ? 0 : 1;
    const t = p - segment;

    const delay = delays[i];
    let eased = Math.min(Math.max((t - delay) / (1 - delay), 0), 1);
    eased = eased * eased * (3 - 2 * eased);

    const i2 = i * 2;
    const from = shapes[segment];
    const to = shapes[segment + 1];
    let x = from[i2] + (to[i2] - from[i2]) * eased;
    let y = from[i2 + 1] + (to[i2 + 1] - from[i2 + 1]) * eased;

    const arc = Math.sin(eased * Math.PI) * amplitudes[i];
    x += perpendiculars[segment][i2] * arc;
    y += perpendiculars[segment][i2 + 1] * arc;

    const time = clock.value / 1000;
    x += Math.sin(time * 1.3 + phases[i]) * 2.4;
    y += Math.cos(time * 1.7 + phases[i] * 1.61) * 2.4;

    const scale = scales[i];
    transform.set(scale, 0, x - scale * (SPRITE_SIZE / 2), y - scale * (SPRITE_SIZE / 2));
  });

  const tint = useDerivedValue(() =>
    interpolateColors(Math.min(Math.max(progress.value, 0), 2), [0, 1, 2], SLIDE_COLORS),
  );

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Fill color={BACKGROUND_COLOR} />
      <Rect x={0} y={0} width={SCREEN_WIDTH} height={SCREEN_HEIGHT * 0.7}>
        <RadialGradient
          c={{ x: SCREEN_WIDTH / 2, y: SCREEN_HEIGHT * 0.3 }}
          r={SCREEN_WIDTH * 0.7}
          colors={["#16162A", BACKGROUND_COLOR]}
        />
      </Rect>
      <Group
        layer={
          <Paint>
            <BlendColor color={tint} mode="srcIn" />
          </Paint>
        }
      >
        <Atlas image={sprite} sprites={sprites} transforms={transforms} />
      </Group>
    </Canvas>
  );
}
