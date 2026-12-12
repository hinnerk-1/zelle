// Fachinhalte der Zelle: Bestandteile, Übungen, Stolpersteine.
// group: both | plant | animal; tags: energy | plan | transport

export const teile = {
  nucleus: { name: "Zellkern", group: "both", tags: ["plan"],
    role: "Im Zellkern liegt der größte Teil der DNA. Ihre Informationen werden unter anderem für die Herstellung von Proteinen gebraucht.",
    analogy: "Bibliothek", example: "Wie in einer Bibliothek liegen hier Baupläne, die man nachlesen und abschreiben kann.",
    limit: "Der Zellkern verwahrt Erbinformation und beteiligt sich an ihrer Nutzung. Er denkt und entscheidet nicht wie ein Gehirn." },
  membrane: { name: "Zellmembran", group: "both", tags: ["transport", "boundary"],
    role: "Die Zellmembran grenzt das Zellinnere ab und regelt, welche Stoffe hinein- oder hinausgelangen.",
    analogy: "Tür mit Einlasskontrolle", example: "Wie am Einlass kommen nur bestimmte Stoffe durch bestimmte Durchgänge.",
    limit: "Die Membran hat viele verschiedene Durchgänge. Manche kleinen Stoffe gelangen auch direkt hindurch." },
  mitochondria: { name: "Mitochondrien", group: "both", tags: ["energy"],
    role: "Mitochondrien stellen bei der Zellatmung ATP her. ATP liefert nutzbare Energie für viele Vorgänge in der Zelle.",
    analogy: "Kraftwerk", example: "Wie ein Kraftwerk machen sie Energie für andere Aufgaben verfügbar.",
    limit: "Zellen erzeugen dabei keinen Strom. Sie übertragen Energie aus Zucker auf ATP." },
  ribosomes: { name: "Ribosomen", group: "both", tags: ["plan"],
    role: "Ribosomen setzen nach einer Abschrift der DNA-Information Aminosäuren zu Proteinen zusammen.",
    analogy: "Werkbank", example: "Wie an einer Werkbank werden Teile nach Anleitung in fester Reihenfolge verbunden.",
    limit: "Ribosomen arbeiten mit einzelnen Molekülen. Niemand bedient sie." },
  golgi: { name: "Golgi-Apparat", group: "both", tags: ["transport"],
    role: "Der Golgi-Apparat verändert und sortiert bestimmte Stoffe und verpackt sie in kleine Transportbläschen.",
    analogy: "Packstation", example: "Wie in einer Packstation werden Pakete sortiert und an verschiedene Ziele geschickt.",
    limit: "Der Golgi-Apparat verpackt nicht nur, er verändert manche Stoffe auch chemisch." },
  er: { name: "Endoplasmatisches Retikulum", short: "ER", group: "both", tags: ["plan", "transport"],
    role: "Das ER ist ein Netz aus Membranen. Am rauen ER entstehen bestimmte Proteine, das glatte ER stellt unter anderem Fette her.",
    analogy: "Förderband", example: "Wie auf einem Förderband wandern Stoffe zwischen verschiedenen Stationen.",
    limit: "Das ER transportiert nicht nur. Dort entstehen und verändern sich auch Stoffe." },
  plasma: { name: "Zellplasma", group: "both", tags: ["transport"],
    role: "Im wässrigen Inneren der Zelle liegen die Zellbestandteile. Dort laufen zahlreiche chemische Reaktionen ab.",
    analogy: "Gefülltes Becken", example: "Wie im Aquarium umgibt Flüssigkeit alles, was darin liegt.",
    limit: "Zellplasma ist dichter als Wasser und voller gelöster Stoffe und feiner Fasern." },
  wall: { name: "Zellwand", group: "plant", tags: ["boundary"],
    role: "Die Zellwand liegt außen um die Zellmembran und gibt der Pflanzenzelle Stabilität und Form.",
    analogy: "Stützmauer", example: "Wie eine Stützmauer hält sie die Form auch unter Druck.",
    limit: "Die Zellwand ist durchlässig. Den Stoffaustausch regelt die Membran darunter." },
  chloroplasts: { name: "Chloroplasten", group: "plant", gruppe: "Nur in grünen Pflanzenzellen", tags: ["energy"],
    role: "In Chloroplasten nutzt die Pflanze Lichtenergie, um bei der Fotosynthese Zucker aufzubauen.",
    analogy: "Solaranlage", example: "Wie eine Solaranlage nutzen sie Licht als Energiequelle.",
    limit: "Chloroplasten bauen Zucker auf. Solarzellen erzeugen elektrischen Strom." },
  vacuole: { name: "Zentralvakuole", group: "plant", tags: [],
    role: "Die große Zentralvakuole speichert Wasser und gelöste Stoffe. Der Druck ihres Inhalts stützt die Pflanzenzelle.",
    analogy: "Wassertank", example: "Wie ein Tank speichert sie Flüssigkeit, bis sie gebraucht wird.",
    limit: "Ein Tank stützt nichts. In die Vakuole strömt Wasser ein. Sie drückt über die Zellmembran gegen die Zellwand, und die feste Wand hält dagegen. So bleibt die Zelle prall." },
  lysosomes: { name: "Lysosomen", group: "animal", tags: [],
    role: "Lysosomen zerlegen Stoffe und alte Zellbestandteile. Die Zelle kann viele Bausteine wiederverwenden.",
    analogy: "Wertstoffhof", example: "Wie auf dem Wertstoffhof wird Altes zerlegt, damit die Materialien wieder nutzbar werden.",
    limit: "In Pflanzenzellen übernimmt die Vakuole ähnliche Abbauaufgaben." }
};

export const reihenfolge = {
  animal: ["membrane", "plasma", "nucleus", "er", "ribosomes", "golgi", "mitochondria", "lysosomes"],
  plant: ["wall", "membrane", "plasma", "nucleus", "er", "ribosomes", "golgi", "mitochondria", "chloroplasts", "vacuole"]
};

export const filter = [
  ["all", "Alle Bestandteile"],
  ["plant", "Nur in der Pflanzenzelle"],
  ["animal", "Nur in der Tierzelle"],
  ["both", "In beiden Zellen"],
  ["energy", "Energie"],
  ["plan", "Bauplan"],
  ["transport", "Transport"],
  ["boundary", "Zellgrenze"]
];

export function passt(id, wert) {
  if (wert === "all") return true;
  const t = teile[id];
  return t.group === wert || t.tags.includes(wert);
}

// Aufgaben zum Antippen im Modell
export const findeAufgaben = [
  { prompt: "Finde den Bestandteil, in dem Fotosynthese abläuft.", answer: "chloroplasts", cell: "plant", hint: "Suche die grünen Körper mit den gestapelten Scheibchen." },
  { prompt: "Finde die dünne Schicht, die den Stoffaustausch an der Zellgrenze regelt.", answer: "membrane", cell: "plant", hint: "Sie liegt direkt unter der dicken Zellwand." },
  { prompt: "Finde einen Bestandteil, der bei der Zellatmung ATP bereitstellt.", answer: "mitochondria", cell: "animal", hint: "Suche die länglichen, rötlichen Körper mit Falten im Inneren." },
  { prompt: "Finde den Ort, an dem der größte Teil der DNA liegt.", answer: "nucleus", cell: "animal", hint: "Er ist der größte runde Körper, violett gefärbt." },
  { prompt: "Finde den Bestandteil, der Stoffe sortiert und in Bläschen verpackt.", answer: "golgi", cell: "animal", hint: "Suche gebogene, übereinanderliegende Säckchen mit kleinen Bläschen." },
  { prompt: "Finde den großen Speicher für Wasser und gelöste Stoffe.", answer: "vacuole", cell: "plant", hint: "Er ist hellblau und füllt einen großen Teil der Pflanzenzelle." },
  { prompt: "Finde die Hülle, die der Pflanzenzelle Form und Halt gibt.", answer: "wall", cell: "plant", hint: "Sie liegt ganz außen und ist dicker als die Membran." },
  { prompt: "Finde einen Bestandteil, der alte Zellteile zerlegt.", answer: "lysosomes", cell: "animal", hint: "Suche kleine, kugelige Bläschen mit dunklem Inhalt." },
  { prompt: "Finde das Membrannetz, das sich an den Zellkern anschließt.", answer: "er", cell: "animal", hint: "Es legt sich in Bögen um den Zellkern und ist blau gefärbt." }
];

// Tier oder Pflanze?
export const artAufgaben = [
  { prompt: "Eine Zelle hat Chloroplasten und eine Zellwand.", answer: "plant", why: "Zellwand und Chloroplasten passen zur Pflanzenzelle, zum Beispiel aus einem grünen Blatt. Tierzellen haben beides nicht." },
  { prompt: "Eine Zelle hat Mitochondrien.", answer: "both", why: "Tier- und Pflanzenzellen betreiben Zellatmung und haben Mitochondrien." },
  { prompt: "Eine Zelle hat keine Zellwand und ist rundlich.", answer: "animal", why: "In unseren beiden Modellen passt die Zelle ohne Zellwand zum Tier. Ein Gerüst aus feinen Fasern gibt ihr Form und Halt. Auch Nachbarzellen beeinflussen ihre Form." },
  { prompt: "Eine Zelle hat eine große Zentralvakuole.", answer: "plant", why: "Die große Vakuole speichert Wasser und stützt die Pflanzenzelle." },
  { prompt: "Eine Zelle hat einen Zellkern, eine Membran und Ribosomen.", answer: "both", why: "Diese Bestandteile haben beide Zellarten." },
  { prompt: "In der Zelle zerlegen Lysosomen alte Zellteile.", answer: "animal", why: "Lysosomen zeigt das Tierzellmodell. In Pflanzen übernimmt die Vakuole ähnliche Aufgaben." }
];

// Stolpersteine: Behauptung, Antwort, Bild-Schlüssel
export const stolpersteine = [
  { claim: "Pflanzen betreiben nur nachts Zellatmung.", bild: "atmung",
    answer: "Nein. Mitochondrien arbeiten Tag und Nacht, denn die Zelle braucht immer ATP. Nachts ruht nur die Fotosynthese." },
  { claim: "Zellen sind flach wie im Schulbuch.", bild: "raum",
    answer: "Nein. Zellen sind räumlich. Das Buch zeigt einen Schnitt, so wie dieses Modell eine Hälfte aufschneidet. Von der Seite siehst du, wie tief die Zelle ist." },
  { claim: "Pflanzenzellen haben keine Mitochondrien.", bild: "mito",
    answer: "Doch. Unsere grüne Blattzelle hat Chloroplasten und Mitochondrien. Auch Wurzelzellen ohne Chloroplasten benötigen ATP. Woher bekommen sie Zucker? Aus anderen Pflanzenteilen: Die Blätter bilden ihn, die Pflanze leitet ihn bis in die Wurzel." },
  { claim: "Die Zellwand ersetzt die Zellmembran.", bild: "wand",
    answer: "Nein. Die Pflanzenzelle hat beides: Die Wand stützt, die Membran darunter regelt den Stoffaustausch. Bei „Zellgrenze“ leuchten beide, die Membran liegt innen." },
  { claim: "Der Zellkern ist das Gehirn der Zelle.", bild: "kern",
    answer: "Nur halb. Der Zellkern verwahrt die Baupläne, er denkt aber nicht. Bei „Bauplan“ leuchten auch ER und Ribosomen: Die Arbeit der Zelle entsteht aus dem Zusammenspiel vieler Bestandteile." },
  { claim: "Alle Zellen sehen gleich aus.", bild: "formen",
    answer: "Nein. Schon diese beiden Zellen sehen verschieden aus: Wechsle zwischen Pflanze und Tier. Form und Ausstattung passen zur Aufgabe: Nervenzellen sind lang gestreckt, rote Blutkörperchen haben keinen Kern." }
];
