"use strict";

const cellPositions = {
  plant: {
    nucleus:[265,268], membrane:[562,84], mitochondria:[580,410], ribosomes:[315,427],
    golgi:[776,312], er:[159,336], plasma:[145,190], wall:[755,90],
    chloroplasts:[452,160], vacuole:[545,267]
  },
  animal: {
    nucleus:[322,247], membrane:[733,120], mitochondria:[573,399], ribosomes:[452,376],
    golgi:[666,276], er:[223,277], plasma:[495,149], lysosomes:[758,330]
  }
};

// Orthografische Projektion des Schnittreliefs. Die Höhen sind schematisch.
function cellView(type, degrees) {
  const angle = degrees * Math.PI / 180;
  const scale = Math.cos(angle);
  const sine = Math.sin(angle);
  const top = 275 * (1 - scale) - 48 * sine;
  const heights = {nucleus:48, mitochondria:20, chloroplasts:14, golgi:15, lysosomes:22, er:12, vacuole:9};
  const positions = {};
  for (const [id, [x, y]] of Object.entries(cellPositions[type])) {
    positions[id] = [x, y - (heights[id] || 0) * sine / scale];
  }
  return {scale, top, positions, depth:96 * sine};
}

function makeCellRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  function ellipse(x,y,rx,ry,angle=0) {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  }

  function shape(plant, inset=0) {
    const path = new Path2D();
    if (plant) {
      path.moveTo(167+inset,77+inset);
      path.bezierCurveTo(330,45+inset,670,55+inset,771-inset,82+inset);
      path.bezierCurveTo(839-inset,97+inset,855-inset,126,852-inset,198);
      path.lineTo(842-inset,405);
      path.bezierCurveTo(838-inset,484-inset,761,503-inset,676,505-inset);
      path.bezierCurveTo(500,521-inset,244,495-inset,124+inset,473-inset);
      path.bezierCurveTo(65+inset,463-inset,58+inset,421,60+inset,368);
      path.lineTo(74+inset,178);
      path.bezierCurveTo(79+inset,115+inset,106+inset,89+inset,167+inset,77+inset);
    } else {
      path.moveTo(114,180);
      path.bezierCurveTo(197,89,335,72,448,91);
      path.bezierCurveTo(574,114,680,68,775,148);
      path.bezierCurveTo(892,243,861,378,746,432);
      path.bezierCurveTo(656,477,602,450,516,474);
      path.bezierCurveTo(373,514,257,489,153,425);
      path.bezierCurveTo(47,362,49,247,114,180);
    }
    path.closePath();
    return path;
  }

  function radial(x,y,r,light,dark) {
    const gradient = ctx.createRadialGradient(x-r*.28,y-r*.35,0,x,y,r);
    gradient.addColorStop(0,light);
    gradient.addColorStop(1,dark);
    return gradient;
  }

  function disc(x,y,rx,ry,angle,light,dark,edge) {
    ellipse(x,y,rx,ry,angle);
    ctx.fillStyle=radial(x,y,Math.max(rx,ry),light,dark);
    ctx.fill();
    ctx.strokeStyle=edge;
    ctx.lineWidth=2;
    ctx.stroke();
  }

  function curved(x,y,points,color,weight) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.bezierCurveTo(...points);
    ctx.strokeStyle=color;
    ctx.lineWidth=weight;
    ctx.lineCap="round";
    ctx.stroke();
  }

  function nucleus(x,y) {
    disc(x,y,87,74,-.25,"#f1bfdc","#9a679e","#69466f");
    disc(x-17,y+14,26,21,-.15,"#ecd5ed","#8b547d","#784776");
    for (let i=0;i<7;i++) {
      const px=x-56+i*16;
      const py=y-22+Math.sin(i*1.35)*20;
      curved(px,py,[px-8,py-16,px+18,py+5,px+14,py+16],"#70476e96",2);
    }
  }

  function mitochondrion(x,y,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    disc(0,0,61,23,0,"#ffd4ab","#c2796e","#8c524e");
    ctx.beginPath();
    ctx.moveTo(-44,8);
    for(let i=0;i<7;i++) {
      const px=-42+i*13;
      ctx.quadraticCurveTo(px+9,i%2 ? 19 : -21,px+13,i%2 ? -7 : 6);
    }
    ctx.lineWidth=2.5;
    ctx.strokeStyle="#814854";
    ctx.stroke();
    ctx.restore();
  }

  function chloroplast(x,y,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    disc(0,0,58,26,0,"#e1ebaa","#6f9c73","#4b795a");
    for (let j=0;j<4;j++) {
      for (let i=0;i<4;i++) {
        ellipse(-33+j*22,-11+i*5+Math.sin(j)*4,9,2.1);
        ctx.fillStyle=i%2 ? "#3d7356" : "#6f8e4c";
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function golgi(x,y) {
    for(let i=0;i<5;i++){
      curved(x-39+i*5,y-30+i*12,[x-20,y-45+i*13,x+22,y+17+i*8,x+48-i*5,y-4+i*9],"#936391",8);
      curved(x-39+i*5,y-31+i*12,[x-20,y-46+i*13,x+22,y+16+i*8,x+48-i*5,y-5+i*9],"#f5c5df",4);
    }
    disc(x+56,y+20,7,6,0,"#f3d9ee","#b482af","#95547c");
    disc(x+35,y+43,9,7,0,"#f6d5e8","#b482af","#95547c");
  }

  function er(x,y) {
    for(let i=0;i<5;i++) {
      curved(x+6*i,y-48+i*18,[x-69+i*6,y-30+i*20,x+15,y+9+i*11,x+31,y-21+i*12],"#7a74ab",7);
      curved(x+6*i,y-49+i*18,[x-69+i*6,y-31+i*20,x+15,y+8+i*11,x+31,y-22+i*12],"#c6c7ea",3);
    }
    for(let i=0;i<19;i++) {
      ellipse(x-27+(i%4)*13+Math.sin(i)*8,y-48+i*5,2.4,2.4);
      ctx.fillStyle="#59446f";
      ctx.fill();
    }
  }

  function ribosomes(x,y) {
    for(let i=0;i<28;i++) {
      const angle=i*2.39;
      const r=7.1*Math.sqrt(i);
      ellipse(x+Math.cos(angle)*r*1.4,y+Math.sin(angle)*r,2.8,2.6);
      ctx.fillStyle=i%2 ? "#785278" : "#a06796";
      ctx.fill();
    }
  }

  function vacuole(x,y) {
    ctx.beginPath();
    ctx.moveTo(x-135,y-58);
    ctx.bezierCurveTo(x-96,y-102,x+82,y-100,x+137,y-59);
    ctx.bezierCurveTo(x+200,y-13,x+103,y+92,x+20,y+94);
    ctx.bezierCurveTo(x-127,y+97,x-161,y+38,x-135,y-58);
    ctx.fillStyle=radial(x,y,195,"#e4f6ed","#a4cdd5");
    ctx.fill();
    ctx.strokeStyle="#66969b";
    ctx.lineWidth=3;
    ctx.stroke();
    curved(x-121,y-53,[x-50,y-93,x+71,y-92,x+124,y-55],"#f9fffaaf",5);
  }

  function draw(type, selected, matches, view) {
    const plant=type==="plant";
    const {positions,scale,top,depth}=view;
    const outer=shape(plant);
    const inner=shape(plant,plant ? 24 : 0);
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle=radial(450,235,525,"#f7f6ec","#d4e4db");
    ctx.fillRect(0,0,width,height);
    for (let i=0;i<1900;i++) {
      const x=(i*167.117)%900;
      const y=(i*117.871)%550;
      ctx.fillStyle=i%2 ? "#65876815" : "#ffffff54";
      ctx.fillRect(x,y,1+(i%3)*.65,1+(i%4)*.45);
    }
    ctx.save();
    ctx.translate(0,top);
    ctx.scale(1,scale);
    const side=ctx.createLinearGradient(60,0,850,0);
    const tones=plant ? ["#396957","#98b887","#527758","#80a77a","#325d53"]
                      : ["#764764","#d68baa","#97526e","#cb86a0","#74416a"];
    tones.forEach((tone,index)=>side.addColorStop(index/4,tone));
    for (let layer=Math.ceil(depth);layer>0;layer--) {
      ctx.save();
      ctx.translate(0,layer/scale);
      ctx.fillStyle=side;
      ctx.fill(outer);
      ctx.restore();
    }
    ctx.save();
    ctx.shadowColor="#314c4e65";
    ctx.shadowBlur=32;
    ctx.shadowOffsetY=14;
    ctx.fillStyle=plant ? "#8ba980" : "#c887a7";
    ctx.fill(outer);
    ctx.restore();
    if (plant) {
      ctx.strokeStyle="#466c56";
      ctx.lineWidth=3;
      ctx.stroke(outer);
      ctx.strokeStyle="#d2e7ac";
      ctx.lineWidth=7;
      ctx.stroke(shape(true,11));
    }
    ctx.fillStyle=plant ? radial(434,253,460,"#edf1bb","#a8c58f") : radial(421,230,465,"#fde0e9","#c78ba8");
    ctx.fill(inner);
    ctx.strokeStyle=plant ? "#4c8f71" : "#8a5479";
    ctx.lineWidth=7;
    ctx.stroke(inner);
    ctx.strokeStyle=plant ? "#cee8be" : "#f7bcd1";
    ctx.lineWidth=2;
    ctx.stroke(inner);
    ctx.save();
    ctx.clip(inner);
    for (let i=0;i<360;i++) {
      ellipse((i*111.731)%900,(i*209.737)%550,1+i%3,.9+i%3,.4);
      ctx.fillStyle=i%3 ? "#fff9e449" : "#6346632b";
      ctx.fill();
    }
    if (plant) {
      vacuole(...positions.vacuole);
      chloroplast(...positions.chloroplasts,.14);
      chloroplast(717,384,-.52);
      chloroplast(387,439,.34);
    } else {
      disc(...positions.lysosomes,32,28,-.35,"#f7d1bb","#ba775e","#9f5a64");
      disc(746,323,7,5,.25,"#fedfd5","#bd8875","#a56864");
      disc(766,339,6,5,.25,"#ffe3d7","#c89178","#a56864");
      disc(675,165,25,20,.4,"#f6d0b6","#c78ca5","#a46b8f");
    }
    mitochondrion(...positions.mitochondria,-.17);
    mitochondrion(plant ? 691 : 228,plant ? 172 : 390,-.52);
    er(...positions.er);
    ctx.save();
    ctx.shadowOffsetY=depth/5;
    ctx.shadowBlur=depth/4;
    ctx.shadowColor="#42234466";
    nucleus(...positions.nucleus);
    ctx.restore();
    golgi(...positions.golgi);
    ribosomes(...positions.ribosomes);
    ctx.restore();
    if (selected === "membrane" || selected === "wall") {
      ctx.save();
      ctx.strokeStyle="#eaffc8";
      ctx.shadowBlur=12;
      ctx.shadowColor="#efe5a9";
      ctx.lineWidth=4;
      ctx.stroke(selected==="wall" ? outer : inner);
      ctx.restore();
    }
    const showFilter=matches.length < Object.keys(positions).length;
    if (showFilter) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0,0,width,height);
      for (const id of matches) {
        const [x,y]=positions[id];
        ctx.moveTo(x+66,y);
        ctx.ellipse(x,y,66,50,0,0,Math.PI*2);
      }
      ctx.fillStyle="#f1f5eab0";
      ctx.fill("evenodd");
      ctx.restore();
    }
    for(const id of showFilter ? matches : [selected]) {
      if(!positions[id]) continue;
      const [x,y]=positions[id];
      const halo=ctx.createRadialGradient(x,y,6,x,y,32);
      halo.addColorStop(0,"#efffd39c");
      halo.addColorStop(1,"#e6ffcb00");
      ellipse(x,y,32,32);
      ctx.fillStyle=halo;
      ctx.fill();
    }
    ctx.restore();
  }
  return draw;
}

function drawAnalogy(canvas, id) {
  const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,320,144);
  ctx.fillStyle="#e5eee1";
  ctx.fillRect(0,0,320,144);
  ctx.strokeStyle="#a5beaa";
  ctx.lineWidth=1;
  for(let x=0;x<320;x+=16) {
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,144);
    ctx.stroke();
  }
  ctx.fillStyle="#c8dcca";
  ctx.fillRect(0,112,320,32);

  function rect(x,y,w,h,fill,edge="#395d49") {
    ctx.fillStyle=fill;
    ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=edge;
    ctx.lineWidth=2;
    ctx.strokeRect(x,y,w,h);
  }
  function line(points,color,weight) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point=>ctx.lineTo(...point));
    ctx.strokeStyle=color;
    ctx.lineWidth=weight;
    ctx.stroke();
  }
  function circle(x,y,r,color) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=color;
    ctx.fill();
  }
  const green="#386357", cream="#f9f2d9", lavender="#967db2", pink="#dfa5aa", dark="#32574c";
  if(id==="nucleus") {
    rect(76,25,168,91,cream);
    for(let row=0;row<2;row++) {
      for(let book=0;book<11;book++) {
        const h=21+(book%3)*4;
        rect(86+book*13,63+row*40-h,10,h,[lavender,green,pink][book%3]);
      }
      line([[77,65+row*40],[241,65+row*40]],dark,3);
    }
  } else if(id==="mitochondria") {
    rect(83,66,106,49,cream);
    rect(178,33,23,82,lavender);
    rect(211,49,18,66,green);
    line([[76,65],[120,45],[166,65]],dark,4);
    for(let x=100;x<171;x+=25) rect(x,77,13,16,pink);
    line([[131,76],[115,98],[132,98],[124,114]],green,5);
  } else if(id==="chloroplasts") {
    circle(226,36,16,"#ddb766");
    rect(91,52,101,46,lavender);
    for(let x=108;x<190;x+=17) line([[x,52],[x,98]],cream,1);
    line([[91,75],[192,75]],cream,1);
    line([[107,99],[98,118],[185,118],[178,99]],dark,3);
  } else if(id==="vacuole") {
    rect(101,38,116,68,cream);
    rect(104,65,110,38,"#9ec9cb");
    line([[217,86],[235,86],[235,101]],green,5);
    line([[123,107],[115,119],[201,119],[194,107]],dark,3);
  } else if(id==="wall") {
    for(let row=0;row<3;row++) {
      for(let brick=0;brick<5;brick++) rect(71+brick*33+(row%2)*16,46+row*19,32,18,row%2 ? pink : cream);
    }
  } else if(id==="membrane") {
    line([[88,115],[88,28],[225,28],[225,115]],dark,4);
    rect(122,40,67,75,green);
    circle(175,77,3,cream);
    line([[204,83],[237,83],[229,76],[237,83],[229,91]],lavender,4);
  } else if(id==="plasma") {
    line([[83,39],[100,113],[220,113],[237,39]],dark,4);
    rect(102,65,116,44,"#9ec9cb","#6c9e9e");
    circle(132,81,12,pink);
    circle(177,92,9,lavender);
    circle(200,76,6,green);
  } else if(id==="lysosomes") {
    rect(90,45,138,67,cream);
    line([[105,63],[213,63],[213,91],[105,91],[105,63]],green,3);
    for(let j=0;j<4;j++) rect(114+j*24,69,12,12,pink);
    line([[110,45],[132,30],[153,45]],dark,3);
  } else {
    line([[65,88],[252,88],[252,106],[65,106],[65,88]],dark,3);
    for(let x=78;x<248;x+=20) circle(x,97,5,green);
    if(id==="golgi") {
      for(let x=92;x<205;x+=46) {
        rect(x,54,30,31,cream);
        rect(x+10,56,10,13,pink);
      }
    } else if(id==="ribosomes") {
      rect(121,48,62,38,lavender);
      for(let x=108;x<222;x+=18) circle(x,67,6,x%4 ? pink : cream);
    } else {
      for(let x=86;x<227;x+=43) rect(x,67,25,18,x%2 ? pink : lavender);
    }
  }
}
