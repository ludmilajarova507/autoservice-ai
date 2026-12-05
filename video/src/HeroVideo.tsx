import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

const SHOTS = [
  "images/hero-bay.jpg",
  "images/diagnostic-bench.jpg",
  "images/engine-precision.jpg",
] as const;

export function HeroVideo() {
  const frame = useCurrentFrame();

  // Бесшовный цикл 300 кадров (10 сек @ 30fps):
  // Кадр 0-105: Сцена 1 (hero-bay)
  // Кадр 80-210: Сцена 2 (diagnostic-bench)
  // Кадр 185-300: Сцена 3 (engine-precision)
  // Кадр 270-300: Плавный возврат к Сцене 1 (scale 1.02) для идеальной петли

  const shot1IntroOpacity = interpolate(frame, [0, 80, 108], [1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shot1OutroOpacity = interpolate(frame, [268, 300], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shot1Opacity = Math.max(shot1IntroOpacity, shot1OutroOpacity);

  const shot1Scale =
    frame >= 268
      ? interpolate(frame, [268, 300], [1.0, 1.02], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        })
      : interpolate(frame, [0, 108], [1.02, 1.08], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });

  const shot2Opacity = interpolate(
    frame,
    [78, 108, 182, 212],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const shot2Scale = interpolate(frame, [78, 212], [1.03, 1.09], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  const shot3Opacity = interpolate(
    frame,
    [182, 212, 268, 300],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const shot3Scale = interpolate(frame, [182, 300], [1.09, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  const scanSweepX = interpolate(frame, [0, 300], [-30, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.55, 1),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#09090B", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: shot1Opacity }}>
        <Img
          src={staticFile(SHOTS[0])}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            scale: shot1Scale,
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: shot2Opacity }}>
        <Img
          src={staticFile(SHOTS[1])}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            scale: shot2Scale,
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: shot3Opacity }}>
        <Img
          src={staticFile(SHOTS[2])}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            scale: shot3Scale,
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, transparent ${scanSweepX - 16}%, rgba(234, 88, 12, 0.16) ${scanSweepX}%, transparent ${scanSweepX + 16}%)`,
        }}
      />

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 80% at 65% 50%, rgba(9, 9, 11, 0.12) 0%, rgba(9, 9, 11, 0.72) 100%)",
        }}
      />
    </AbsoluteFill>
  );
}
