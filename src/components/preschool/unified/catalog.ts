import type { PreschoolAge } from "../wonder/curriculum";
import { V15_GAMES, type V15Age, type V15Game } from "../v15/catalog";

export type GameKind = "colors" | "shapes" | "pattern" | "count" | "feelings" | "garden";
export const GAME_LIBRARY: {id:GameKind;title:string;detail:string;icon:string;from:PreschoolAge;area:string}[] = [
 {id:"colors",title:"Το ουράνιο τόξο",detail:"Διάλεξε το σωστό χρώμα",icon:"🌈",from:0,area:"Χρώματα"},
 {id:"shapes",title:"Σχήματα στη φωλιά",detail:"Βρες ποιο σχήμα ταιριάζει",icon:"🔵",from:0,area:"Οπτική διάκριση"},
 {id:"garden",title:"Μεγαλώνω τον Σπορούλη",detail:"Χώμα, νερό, ήλιος και φροντίδα",icon:"🌱",from:0,area:"Φύση"},
 {id:"feelings",title:"Πώς νιώθει ο φίλος μου;",detail:"Μαθαίνω να αναγνωρίζω συναισθήματα",icon:"💛",from:1,area:"Συναισθήματα"},
 {id:"pattern",title:"Το μονοπάτι των μοτίβων",detail:"Ποιο έρχεται μετά;",icon:"🧩",from:1,area:"Σκέψη"},
 {id:"count",title:"Ο κήπος με τα μήλα",detail:"Μετράω παίζοντας",icon:"🍎",from:2,area:"Μαθηματικά"}
];

export const AGE_MAP: Record<PreschoolAge, V15Age> = { 0: "2-3", 1: "3-4", 2: "4-5", 3: "5-6" };
export function wonderGames(age: PreschoolAge) { return GAME_LIBRARY.filter(g => g.from <= age); }
export function recoveredGames(age: PreschoolAge): V15Game[] { return V15_GAMES.filter(g => g.ages.includes(AGE_MAP[age])); }
// V12 is intentionally not advertised: unpinned CDN and physics/runtime gates remain open.
