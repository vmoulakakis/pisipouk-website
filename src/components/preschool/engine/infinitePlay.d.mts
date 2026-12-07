export type MissionKind = "colors"|"shapes"|"garden"|"feelings"|"pattern"|"count"|"feed"|"sort"|"necklace"|"music";
export type MissionOption = { id: string; label: string; glyph: string; color?: string };
export type MissionRound = { prompt: string; correct: string; options: MissionOption[]; visual: string[]; description: string };
export type Mission = { kind: MissionKind; age: number; seed: number; version: number; signature: string; title: string; rounds: MissionRound[]; goal: number; targets: string[]; sequence: string[]; order: string[] };
export function buildMission(kind: MissionKind, age: number, seed: number): Mission;
export function validateMission(mission: Mission): boolean;
export function nextMission(kind: MissionKind, age: number): Mission;
