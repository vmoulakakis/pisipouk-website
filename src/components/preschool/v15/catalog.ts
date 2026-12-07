import exterior from "@/assets/pisipouk-exterior.webp";
import classroom from "@/assets/pisipouk-classroom.webp";

export type V15Age="2-3"|"3-4"|"4-5"|"5-6";
export type V15GameId="necklace"|"feed"|"sort"|"music";

export type V15Game={
  id:V15GameId;
  title:string;
  ages:V15Age[];
  intro:string;
  skill:string;
  minutes:string;
  cover:string;
  accent:string;
};

export const V15_GAMES:V15Game[]=[
  {id:"feed",title:"Ταΐζω τον Πισιπούκ",ages:["2-3","3-4"],intro:"Διάλεξε, πιάσε και δώσε φαγητό στον Πισιπούκ.",skill:"καθημερινή ζωή • επιλογή • συντονισμός",minutes:"3–6′",cover:exterior,accent:"#40c987"},
  {id:"sort",title:"Τα Καλάθια των Χρωμάτων",ages:["2-3","3-4"],intro:"Βάλε κάθε αντικείμενο στο καλάθι που του ταιριάζει.",skill:"χρώματα • ταξινόμηση • οπτική διάκριση",minutes:"3–7′",cover:classroom,accent:"#ffae2f"},
  {id:"necklace",title:"Το Κολιέ του Πισιπούκ",ages:["3-4","4-5","5-6"],intro:"Πέρασε χάντρες, δέσε το κορδόνι και χάρισέ το στον Πισιπούκ.",skill:"λεπτή κίνηση • μοτίβα • δημιουργία",minutes:"5–9′",cover:classroom,accent:"#ff4f88"},
  {id:"music",title:"Η Μπάντα του Πισιπούκ",ages:["2-3","3-4","4-5","5-6"],intro:"Παίξε ελεύθερα, άκου και φτιάξε τον δικό σου ρυθμό.",skill:"ρυθμός • ακουστική μνήμη • ελεύθερο παιχνίδι",minutes:"4–10′",cover:exterior,accent:"#7155e6"},
];

