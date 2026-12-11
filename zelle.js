"use strict";

const parts = {
  nucleus: { name:"Zellkern", group:"both", tags:["plan"], role:"Im Zellkern liegt der größte Teil der DNA. Ihre Informationen werden unter anderem für die Herstellung von Proteinen gebraucht.", analogy:"Bibliothek", example:"Dort sind Baupläne abgelegt, die man nachlesen und abschreiben kann.", limit:"Der Zellkern verwahrt Erbinformation und beteiligt sich an ihrer Nutzung. Er denkt und entscheidet nicht wie ein Gehirn." },
  membrane: { name:"Zellmembran", group:"both", tags:["transport"], role:"Die Zellmembran grenzt das Zellinnere ab und regelt, welche Stoffe hinein- oder hinausgelangen.", analogy:"Tür mit Zugangskontrolle", example:"Durchgänge lassen bestimmte Stoffe passieren.", limit:"Die Membran hat viele verschiedene Durchgänge. Manche Stoffe gelangen auch direkt hindurch." },
  mitochondria: { name:"Mitochondrien", group:"both", tags:["energy"], role:"Mitochondrien stellen bei der Zellatmung ATP her. ATP liefert nutzbare Energie für viele Vorgänge in der Zelle.", analogy:"Kraftwerk", example:"Ein Kraftwerk macht Energie für andere Aufgaben verfügbar.", limit:"Zellen erzeugen dabei keinen Strom wie ein Kraftwerk. Sie übertragen Energie auf ATP." },
  ribosomes: { name:"Ribosomen", group:"both", tags:["plan"], role:"Ribosomen setzen nach einer Abschrift der DNA-Information Aminosäuren zu Proteinen zusammen.", analogy:"Werkbank", example:"An einer Werkbank werden Teile in einer bestimmten Reihenfolge zusammengesetzt.", limit:"Ribosomen arbeiten mit einzelnen Molekülen. Sie brauchen keine Person, die sie bedient." },
  golgi: { name:"Golgi-Apparat", group:"both", tags:["transport"], role:"Der Golgi-Apparat verändert und sortiert bestimmte Stoffe und verpackt sie in kleine Transportbläschen.", analogy:"Packstation", example:"Pakete werden sortiert und an verschiedene Ziele weitergeschickt.", limit:"Der Golgi-Apparat verpackt Stoffe und verändert manche davon chemisch." },
  er: { name:"Endoplasmatisches Retikulum", group:"both", tags:["plan","transport"], role:"Das ER ist ein Membrannetz. Am rauen ER entstehen bestimmte Proteine. Das glatte ER stellt unter anderem Fette her.", analogy:"Förderband", example:"Auf einem Förderband bewegen sich Teile zwischen verschiedenen Stationen.", limit:"Das ER transportiert Stoffe und ist zugleich ein Ort, an dem Stoffe entstehen und bearbeitet werden." },
  plasma: { name:"Zellplasma", group:"both", tags:["transport"], role:"Im wässrigen Inneren der Zelle liegen viele Zellbestandteile. Dort laufen zahlreiche chemische Reaktionen ab.", analogy:"Gefülltes Becken", example:"In einem Becken umgibt Flüssigkeit alles, was darin liegt.", limit:"Zellplasma enthält viele gelöste Stoffe und Strukturen. Es ist dichter und aktiver als Wasser in einem Becken." },
  wall: { name:"Zellwand", group:"plant", tags:[], role:"Die Zellwand liegt außen um die Zellmembran und gibt der Pflanzenzelle Stabilität und Form.", analogy:"Stützende Mauer", example:"Eine Mauer hält eine Form auch unter Druck stabil.", limit:"Die Zellwand ist durchlässig. Die darunterliegende Membran regelt den Stoffaustausch." },
  chloroplasts: { name:"Chloroplasten", group:"plant", tags:["energy"], role:"In Chloroplasten nutzt die Pflanze Lichtenergie, um bei der Fotosynthese Zucker aufzubauen.", analogy:"Solarzelle", example:"Eine Solarzelle nutzt Licht als Energiequelle.", limit:"Chloroplasten bauen Zucker auf. Solarzellen erzeugen elektrischen Strom." },
  vacuole: { name:"Zentralvakuole", group:"plant", tags:[], role:"Die große Zentralvakuole speichert Wasser und gelöste Stoffe. Der Druck ihres Inhalts stützt die Pflanzenzelle.", analogy:"Wassertank", example:"Ein Tank speichert Flüssigkeit, bis sie gebraucht wird.", limit:"Die Vakuole trägt durch ihren Druck zur Stabilität bei und speichert auch gelöste Stoffe." },
  lysosomes: { name:"Lysosomen", group:"animal", tags:[], role:"Lysosomen zerlegen Stoffe und alte Zellbestandteile. Die Zelle kann viele der Bausteine wiederverwenden.", analogy:"Recyclinganlage", example:"Gebrauchte Dinge werden zerlegt, damit ihre Materialien wieder nutzbar werden.", limit:"In Pflanzen übernehmen Vakuolen ähnliche Abbauaufgaben. Lysosomen in dieser Form zeigt das Tierzellmodell." }
};

const myths = [
  ["Pflanzen betreiben nur nachts Zellatmung.","Licht","und","Dunkelheit","Auch tagsüber brauchen Pflanzen ATP. Schalte im Versuch das Licht ein und beobachte das Mitochondrium."],
  ["Zellen sind flach wie im Schulbuch.","ganze Zelle","→","Schnittansicht","Zellen sind räumlich. Die Karte zeigt eine Schnittebene, damit du ins Innere schauen kannst."],
  ["Pflanzenzellen haben keine Mitochondrien.","Pflanze","✓","Mitochondrien","Auch Pflanzenzellen betreiben Zellatmung. Mitochondrien kommen in beiden Modellen vor."],
  ["Die Zellwand ersetzt die Zellmembran.","Zellwand","außen","Membran","Die Pflanzenzelle besitzt beides. Die Wand stützt. Die Membran liegt darunter und regelt den Stoffaustausch."],
  ["Der Zellkern ist das Gehirn der Zelle.","Zellkern","→","DNA","Der Zellkern enthält den größten Teil der DNA. Die Arbeit der Zelle entsteht aus dem Zusammenspiel vieler Bestandteile."],
  ["Alle Zellen sehen gleich aus.","Nervenzelle","≠","Blattzelle","Zellform und Ausstattung hängen von der Aufgabe ab. Lange Fortsätze einer Nervenzelle passen zum Weiterleiten von Signalen."]
];

const questions = [
  { prompt:"Welcher Bestandteil ermöglicht Fotosynthese?", answer:"chloroplasts", hint:"Suche die grünen Bestandteile, die Licht aufnehmen.", cell:"plant", choices:["chloroplasts","mitochondria","nucleus"], feedback:"Chloroplasten nutzen Lichtenergie, um Zucker aufzubauen." },
  { prompt:"Finde in der Karte den Bestandteil, der den Stoffaustausch an der Zellgrenze regelt.", answer:"membrane", hint:"Die gesuchte dünne Schicht liegt direkt unter der Zellwand.", cell:"plant", feedback:"Die Zellmembran liegt bei der Pflanzenzelle direkt unter der Zellwand." },
  { prompt:"Welche Zelle zeigt hier eine Zellwand und eine große Zentralvakuole?", answer:"Pflanzenzelle", hint:"Vergleiche die äußere Begrenzung beider Zellarten.", choices:["Tierzelle","Pflanzenzelle","Beide"], feedback:"Die Zellwand und die Zentralvakuole stützen die Pflanzenzelle." },
  { prompt:"Finde in der Tierzellkarte den Bestandteil, der ATP bei der Zellatmung bereitstellt.", answer:"mitochondria", hint:"Suche die länglichen, rötlichen Bestandteile mit den Falten im Inneren.", cell:"animal", feedback:"Mitochondrien gibt es in Tier- und Pflanzenzellen." }
];

const byId=id=>document.getElementById(id);
const renderCell=makeCellRenderer(byId("cell-canvas"));
const markers=byId("markers");
const partButtons=byId("parts");
const filter=byId("filter");
let cell="plant";
let selected="nucleus";
let questionIndex=0;
let mapQuiz=false;
let solved=false;
const mapFeedback=document.createElement("p");
mapFeedback.className="map-feedback";
mapFeedback.setAttribute("role","status");
mapFeedback.hidden=true;
partButtons.after(mapFeedback);

function matches(id) {
  return filter.value==="all" || parts[id].group===filter.value || parts[id].tags.includes(filter.value);
}

function showSelection() {
  const part=parts[selected];
  byId("part-type").textContent={plant:"Typisch Pflanzenzelle",animal:"Typisch Tierzelle",both:"In beiden Zellmodellen"}[part.group];
  byId("part-title").textContent=part.name;
  byId("part-role").textContent=part.role;
  byId("analogy-title").textContent=part.analogy;
  byId("analogy-text").textContent=part.example;
  byId("analogy-limit").textContent=part.limit;
  drawAnalogy(byId("analogy-canvas"),selected);
  refreshHighlights();
}

function refreshHighlights() {
  document.querySelectorAll("[data-part]").forEach(button=>{
    button.setAttribute("aria-pressed",String(button.dataset.part===selected));
    button.classList.toggle("is-muted",!matches(button.dataset.part) && button.dataset.part!==selected);
  });
  const angle=Number(byId("tilt").value);
  byId("angle").textContent=angle+"°";
  const view=cellView(cell,angle);
  markers.querySelectorAll("button").forEach(marker=>{
    const y=view.positions[marker.dataset.part][1];
    marker.style.top=(view.top+view.scale*y)*100/550+"%";
  });
  renderCell(cell,selected,Object.keys(cellPositions[cell]).filter(matches),view);
}

function choose(id, event) {
  if (!matches(id)) filter.value="all";
  selected=id;
  showSelection();
  if (mapQuiz && !solved) {
    checkAnswer(id);
    mapFeedback.scrollIntoView({block:"nearest"});
  } else if (event.detail>0 && matchMedia("(max-width:760px)").matches) {
    byId("part-title").scrollIntoView({block:"nearest"});
  }
}

function setCell(type) {
  cell=type;
  if (!cellPositions[type][selected]) selected="nucleus";
  document.querySelectorAll("[data-cell]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.cell===cell)));
  byId("map-title").textContent=cell==="plant" ? "Pflanzenzelle" : "Tierzelle";
  markers.replaceChildren();
  partButtons.replaceChildren();
  Object.entries(cellPositions[cell]).forEach(([id,[x]],index)=>{
    const marker=document.createElement("button");
    marker.type="button";
    marker.className="marker";
    marker.dataset.part=id;
    marker.setAttribute("aria-label",parts[id].name);
    marker.style.left=100*x/900+"%";
    const number=document.createElement("i");
    number.textContent=index+1;
    number.setAttribute("aria-hidden","true");
    marker.append(number);
    marker.addEventListener("click",event=>choose(id,event));
    markers.append(marker);

    const named=document.createElement("button");
    named.type="button";
    named.dataset.part=id;
    const label=document.createElement("span");
    label.setAttribute("aria-hidden","true");
    label.textContent=index+1;
    named.append(label,parts[id].name);
    named.addEventListener("click",event=>choose(id,event));
    partButtons.append(named);
  });
  showSelection();
}

function checkAnswer(answer, button) {
  const question=questions[questionIndex];
  const wrongCell=mapQuiz && cell!==question.cell;
  const correct=!wrongCell && answer===question.answer;
  const text=wrongCell ? "Wechsle zurück zur "+(question.cell==="plant" ? "Pflanzenzelle." : "Tierzelle.")
    : correct ? "Richtig. "+question.feedback : "Versuch es noch einmal. " + question.hint;
  if(button) {
    button.classList.toggle("correct",correct);
    button.classList.toggle("wrong",!correct);
  }
  byId("quiz-feedback").textContent=text;
  if (mapQuiz) {
    mapFeedback.replaceChildren(text);
    if(correct) {
      const link=document.createElement("a");
      link.href="#uebung";
      link.textContent="Zur nächsten Aufgabe";
      mapFeedback.append(" ",link);
    }
  }
  if (correct) {
    solved=true;
    byId("quiz-next").hidden=false;
    byId("quiz-options").querySelectorAll("button").forEach(option=>option.setAttribute("aria-disabled","true"));
  }
}

function openMapQuestion(question) {
  if(solved) return;
  setCell(question.cell);
  filter.value="all";
  refreshHighlights();
  mapQuiz=true;
  mapFeedback.hidden=false;
  mapFeedback.textContent=question.prompt;
  markers.querySelector("button")?.focus({preventScroll:true});
  byId("map").scrollIntoView({block:"start"});
}

function showQuestion() {
  const question=questions[questionIndex];
  solved=false;
  mapQuiz=false;
  mapFeedback.hidden=true;
  byId("quiz-feedback").textContent="";
  byId("quiz-prompt").textContent=question.prompt;
  byId("quiz-next").hidden=true;
  byId("quiz-next").textContent=questionIndex===questions.length-1 ? "Neu starten" : "Weiter";
  const options=byId("quiz-options");
  options.replaceChildren();
  if (!question.choices) {
    const button=document.createElement("button");
    button.type="button";
    button.textContent="In der Karte lösen";
    button.addEventListener("click",()=>openMapQuestion(question));
    options.append(button);
    return;
  }
  question.choices.forEach(choice=>{
    const button=document.createElement("button");
    button.type="button";
    button.textContent=parts[choice]?.name ?? choice;
    button.addEventListener("click",()=>{
      if (!solved) checkAnswer(choice,button);
    });
    options.append(button);
  });
}

function showMyths() {
  myths.forEach(([claim,left,relation,right,answer])=>{
    const card=document.createElement("details");
    const prompt=document.createElement("summary");
    prompt.textContent=claim;
    const graphic=document.createElement("div");
    graphic.className="mini";
    [left,relation,right].forEach((value,index)=>{
      const label=document.createElement("span");
      if(index===1) label.className="relation";
      label.textContent=value;
      graphic.append(label);
    });
    const text=document.createElement("p");
    text.textContent=answer;
    card.append(prompt,graphic,text);
    byId("myths").append(card);
  });
}

document.querySelectorAll("[data-cell]").forEach(button=>button.addEventListener("click",()=>{
  filter.value="all";
  setCell(button.dataset.cell);
}));
filter.addEventListener("change",()=>{
  if (filter.value==="plant" && cell!=="plant") setCell("plant");
  else if (filter.value==="animal" && cell!=="animal") setCell("animal");
  const focus = Object.keys(cellPositions[cell]).find(matches);
  if (!matches(selected) && focus) selected=focus;
  showSelection();
});
byId("quiz-next").addEventListener("click",()=>{
  questionIndex=(questionIndex+1)%questions.length;
  showQuestion();
  byId("quiz-options").querySelector("button")?.focus();
});
byId("tilt").addEventListener("input",refreshHighlights);
setCell(cell);
showQuestion();
showMyths();
