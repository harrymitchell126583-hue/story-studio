import { FILM_SETS } from "../film/sets";
import { makeClass2 } from "./class2";
import type { SetDef } from "../core/stage";
import { makeTown } from "./town";
import { makeClassroom, makeCorridor, makeGym } from "./school";
import { makeDining } from "./dining";
export const MAKERS: Record<string, () => SetDef> = { town: makeTown, classroom: makeClassroom, corridor: makeCorridor, gym: makeGym, dining: makeDining, class2: makeClass2, ...FILM_SETS };
