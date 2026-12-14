export const GOAL = 3360;
export const ZONES = [
  {at:0, name:"Delhi Outskirts", sub:"Find your lane on the highway", kind:0, gate:"DELHI OUTSKIRTS", short:"Delhi"},
  {at:430, name:"Murthal Dhaba", sub:"Chai stop · watch for people crossing", kind:1, gate:"MURTHAL DHABA", short:"Murthal"},
  {at:890, name:"Pinjore Foothills", sub:"The plains give way to the hills", kind:2, gate:"PINJORE FOOTHILLS", short:"Pinjore"},
  {at:1260, name:"Dharampur Ascent", sub:"Steeper grades and tighter bends", kind:3, gate:"DHARAMPUR ASCENT", short:"Dharampur"},
  {at:1720, name:"Pine Switchbacks", sub:"Brake early through the pine bends", kind:4, gate:"PINE SWITCHBACKS", short:"Pine bends"},
  {at:2230, name:"Garkhal Crossing", sub:"Yield to pedestrians near the shops", kind:5, gate:"GARKHAL CROSSING", short:"Garkhal"},
  {at:2730, name:"Ventus Pines Kasauli", sub:"Reception ahead", kind:6, gate:"VENTUS PINES KASAULI", short:"Ventus Pines"}
];

export const BENDS = [
  { at: 1080, dir: 1, lim: 80 },
  { at: 1395, dir: -1, lim: 72 },
  { at: 1580, dir: 1, lim: 66 },
  { at: 1815, dir: -1, lim: 62 },
  { at: 2000, dir: 1, lim: 64 },
  { at: 2190, dir: -1, lim: 58 },
  { at: 2410, dir: 1, lim: 65 },
  { at: 2640, dir: -1, lim: 58 },
  { at: 2850, dir: 1, lim: 58 },
  { at: 3060, dir: -1, lim: 62 }
];

export const LANDMARKS = [
  { at: 532, type: "murthal", crossings: [554, 602] },
  { at: 2380, type: "garkhal", crossings: [2393, 2453] }
];

export const RIDER_ART = {
  sikh:{ portrait:"mascot-sardar", mounted:"rider-sardar" },
  guy:{ portrait:"mascot-curly", mounted:"rider-curly" },
  girl:{ portrait:"mascot-delhi", mounted:"rider-delhi" }
};

export const PICKUPS = [
  {at:220, lane:1, kind:"heart"},
  {at:365, lane:1, kind:"chai", duration:1.45},
  {at:665, lane:1, kind:"heart"},
  {at:930, lane:1, kind:"chai", duration:2.05},
  {at:1145, lane:1, kind:"heart"},
  {at:1540, lane:0, kind:"heart"},
  {at:1940, lane:2, kind:"heart"},
  {at:2130, lane:1, kind:"chai", duration:2.8},
  {at:2490, lane:1, kind:"heart"},
  {at:2875, lane:1, kind:"heart"}
];
