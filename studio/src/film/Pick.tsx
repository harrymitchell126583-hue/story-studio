// Any list of film frames as one tiny video: one browser page draws them all, so a check of every shot takes minutes.
import React from "react";
import { getInputProps } from "remotion";
import { View } from "../trailer/View";
import { makeAt } from "./kit";
import { ALL } from "./all";
const at = makeAt(ALL); export const pickF = (): number[] => (getInputProps() as { pick?: number[] }).pick ?? [0];
export const Pick: React.FC = () => <View at={(i) => { const f = pickF()[i] ?? 0; return { ...at(f), f }; }} />;
