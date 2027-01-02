import { Film, FILM_F } from "./film/Film";
import { Pick, pickF } from "./film/Pick";
import { Places, PLACES } from "./film/Places";
import { sceneAt, T_TOTAL } from "./trailer_v2/scene";
import { BOARD, boardAt } from "./trailer_v2/board";
import { HeroOptions, HERO_SIZE } from "./trailer_v2/HeroOptions";
import React from "react";
import { Composition, getInputProps } from "remotion";
import { CastSheet, CAST_SIZE } from "./trailer/CastSheet";
import { CastSheet2, CAST2_SIZE } from "./trailer_v2/CastSheet2";
import { Look } from "./trailer/Look";
import { Thumbs } from "./trailer/Thumbs";
import { View } from "./trailer/View";
import { at, TOTAL } from "./trailer/shots";
const Sparse: React.FC = () => <View at={(i) => at((getInputProps() as { frames?: number[] }).frames?.[i] ?? 0)} />;
const Board: React.FC = () => <View at={boardAt} />;
const SceneV2: React.FC = () => <View at={sceneAt} />;
const Trailer: React.FC = () => <View at={at} />;
export const Root: React.FC = () => (<>
  <Composition id="Cast" component={CastSheet} durationInFrames={1} fps={30} width={CAST_SIZE[0]} height={CAST_SIZE[1]} />
  <Composition id="HeroOptions" component={HeroOptions} durationInFrames={1} fps={30} width={HERO_SIZE[0]} height={HERO_SIZE[1]} />
  <Composition id="Board" component={Board} durationInFrames={BOARD.length} fps={30} width={1920} height={1080} />
  <Composition id="SceneV2" component={SceneV2} durationInFrames={T_TOTAL} fps={30} width={1920} height={1080} />
  <Composition id="CastV2" component={CastSheet2} durationInFrames={1} fps={30} width={CAST2_SIZE[0]} height={CAST2_SIZE[1]} />
  <Composition id="Look" component={Look} durationInFrames={2} fps={30} width={1920} height={1080} />
  <Composition id="Sparse" component={Sparse} durationInFrames={((getInputProps() as { frames?: number[] }).frames ?? [0]).length} fps={30} width={(getInputProps() as { low?: boolean }).low ? 960 : 1920} height={(getInputProps() as { low?: boolean }).low ? 540 : 1080} />
  <Composition id="Trailer" component={Trailer} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
  <Composition id="Film" component={Film} durationInFrames={FILM_F} fps={30} width={1920} height={1080} />
  <Composition id="Pick" component={Pick} durationInFrames={pickF().length} fps={30} width={640} height={360} />
  <Composition id="Places" component={Places} durationInFrames={PLACES} fps={30} width={1920} height={1080} />
  <Composition id="Thumbs" component={Thumbs} durationInFrames={3} fps={30} width={1920} height={1080} />
</>);
