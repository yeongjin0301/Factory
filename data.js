const W=96,H=64,T=20,D=[[0,-1],[1,0],[0,1],[-1,0]],AR=['↑','→','↓','←'];
const R={wood:['목재','#a0703c'],stone:['석재','#9aa0a6'],iron:['철광석','#c4694a'],oil:['석유','#7a5aa8'],water:['물','#4aa3df'],fiber:['식물 섬유','#7fae4a'],resin:['수지','#d9a441'],plank:['판자','#e6c07b'],plate:['철판','#aebdcc'],nail:['못','#8c97a0'],wire:['전선','#d98b3a'],rope:['밧줄','#b79a6a'],tape:['테이프','#c9c24f'],charcoal:['숯','#3d3d44'],fuel:['연료','#e8b923']};
const B={
conveyor:{n:'컨베이어',c:{wood:1,stone:1},i:'➡️',col:'#3a4750'},
logger:{n:'벌목기',c:{wood:10,stone:5},i:'🪓',on:['wood'],out:'wood',p:1.4,pw:2,col:'#2f6b3d'},
gatherer:{n:'식물 채집기',c:{wood:8,stone:4},i:'🌿',on:['plant'],out:'fiber',p:1.2,pw:1,col:'#4f7a2f'},
tapper:{n:'수액 채취기',c:{wood:8,plank:4,rope:2},i:'🍯',on:['wood'],out:'resin',p:3,pw:1,col:'#8a6a2a'},
drill:{n:'채굴기',c:{wood:10,stone:10},i:'⛏️',on:['stone'],out:'stone',p:1.6,pw:2,col:'#6b5a2f'},
imine:{n:'철광석 채굴기',c:{stone:20,wood:10,plank:6},i:'⚒️',on:['iron'],out:'iron',p:2,pw:3,col:'#7a4a3a'},
pump:{n:'석유 추출기',c:{plank:10,nail:12,plate:8,tape:4},i:'🛢️',on:['oil'],out:'oil',p:2,pw:3,col:'#4a3a6b'},
wpump:{n:'양수기',c:{plank:6,nail:6,plate:4,tape:2},i:'🚰',on:['water'],out:'water',p:1.2,pw:2,col:'#2f7a8f'},
saw:{n:'제재소',c:{wood:20,stone:15},i:'🪚',inp:{wood:2},out:'plank',p:1.5,pw:3,col:'#7a5a33'},
kiln:{n:'숯가마',c:{stone:30,plank:4},i:'🧱',inp:{wood:3},out:'charcoal',p:4,pw:2,col:'#4a4046'},
furn:{n:'용광로',c:{stone:30,iron:10},i:'🔥',inp:{iron:2},out:'plate',p:2,pw:4,col:'#7a3a2a'},
crafter:{n:'제작기',c:{plate:8,plank:8,stone:10},i:'🛠️',pw:3,col:'#5a626a'},
refi:{n:'정유소',c:{plank:10,nail:15,plate:15,wire:6,tape:4},i:'⚗️',inp:{oil:2},out:'fuel',p:2.5,pw:4,col:'#2f5a6b'},
store:{n:'창고',c:{plank:10,nail:8,stone:20},i:'📦',col:'#4a5560'},
lab:{n:'연구소',c:{plank:12,stone:20},i:'🔬',pw:3,col:'#2f4a7a'},
split:{n:'분배기',c:{plank:4,stone:6},i:'🔀',col:'#5a5a2f'},
unload:{n:'배출기',c:{plank:6,plate:4,stone:10},i:'📤',pw:1,col:'#2f5a4a'},
arm:{n:'기계 팔',c:{plank:4,plate:4,nail:6,wire:2},i:'🦾',pw:1,col:'#6a5a3a'},
hydro:{n:'수력 발전기',c:{wood:20,stone:15},i:'💧',on:['water'],col:'#2f6b8f'},
boiler:{n:'보일러 발전기',c:{plank:6,nail:8,plate:10,tape:4},i:'♨️',col:'#8f4a2f'}};
// 시설 해금 연구: 연구소로 제출해야 하는 물품
const UK={crafter:{plank:8,plate:6,stone:10},arm:{plank:6,nail:8,wire:2},kiln:{wood:20,stone:10,plank:6},tapper:{plank:8,fiber:6},pump:{plank:10,nail:10,plate:8,rope:4},wpump:{plank:6,nail:6,plate:4,tape:2},store:{plank:8,nail:6,rope:2},refi:{plank:10,nail:12,plate:12,wire:6,tape:4},boiler:{plank:6,nail:8,plate:10,wire:4,tape:4}};
const RCP={nail:{inp:{plate:1},out:'nail',outn:4,p:1.2},wire:{inp:{plate:1},out:'wire',outn:2,p:1.4},rope:{inp:{fiber:2},out:'rope',p:1.5},tape:{inp:{fiber:2,resin:1},out:'tape',p:2}};
const PICK=['crafter','unload','arm'],MIG={nailer:'nail',wirer:'wire',roper:'rope',taper:'tape'};
let unl={};
// 시설 레벨 연구: 현재 레벨 x 수량만큼 제출
const LREQ={logger:{plank:6,rope:2},gatherer:{plank:3,rope:2},tapper:{plank:4,rope:2},drill:{plank:4,plate:3},imine:{plate:4,nail:4},kiln:{stone:10,plank:4},saw:{plank:5,nail:3},furn:{stone:12,plate:4,charcoal:3},crafter:{plate:5,plank:4,nail:2},arm:{plank:4,nail:4,wire:2},pump:{plate:5,nail:4,tape:2},wpump:{plate:3,tape:2},refi:{plate:6,wire:3,nail:5},hydro:{plank:6,nail:6,wire:2},boiler:{plate:6,wire:3,tape:2},conveyor:{plank:4,nail:3,rope:1}};
const UP=Object.keys(LREQ),MAXL=5;
