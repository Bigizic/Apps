import { Composition } from "remotion";
import TravelComposition from "./TravelComposition";

export function RemotionRoot() {
  return (
    <Composition
      id="travel-story"
      component={TravelComposition}
      durationInFrames={60 * 10}
      fps={60}
      width={1080}
      height={1920}
    />
  );
}
