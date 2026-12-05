import { Composition } from "remotion";
import { HeroVideo } from "./HeroVideo";

export function RemotionRoot() {
  return (
    <Composition
      id="HeroBg"
      component={HeroVideo}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
    />
  );
}
