import React from "react";
import { Composition, getInputProps } from "remotion";
import { CastSheet, CAST_SIZE } from "./trailer/CastSheet";
import { Look } from "./trailer/Look";
import { Thumbs } from "./trailer/Thumbs";
import { View } from "./trailer/View";
import { at, TOTAL } from "./trailer/shots";
const Sparse: React.FC = () => <View at={(i) => at((getInputProps() as { frames?: number[] }).frames?.[i] ?? 0)} />;
const Trailer: React.FC = () => <View at={at} />;
export const Root: React.FC = () => (<>
  <Composition id="Cast" component={CastSheet} durationInFrames={1} fps={30} width={CAST_SIZE[0]} height={CAST_SIZE[1]} />
  <Composition id="Look" component={Look} durationInFrames={2} fps={30} width={1920} height={1080} />
  <Composition id="Sparse" component={Sparse} durationInFrames={((getInputProps() as { frames?: number[] }).frames ?? [0]).length} fps={30} width={(getInputProps() as { low?: boolean }).low ? 960 : 1920} height={(getInputProps() as { low?: boolean }).low ? 540 : 1080} />
  <Composition id="Trailer" component={Trailer} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
  <Composition id="Thumbs" component={Thumbs} durationInFrames={3} fps={30} width={1920} height={1080} />
</>);
