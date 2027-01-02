import React from "react";
import { View } from "../trailer/View";
import { makeAt, plan, TOTAL_F } from "./kit";
import { ALL } from "./all";
const at = makeAt(ALL); export const FILM_F = TOTAL_F, SHOT_PLAN = plan(ALL);
export const Film: React.FC = () => <View at={at} />;
