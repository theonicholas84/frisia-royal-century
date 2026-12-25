// Map vectors are TEMPORARY approximations: x=(lon-6.5)*200, y=(53.8-lat)*300
export const PROVINCES=[
{id:'ostfriesland',name:'Ostfriesland',label:[205,120],points:'110,135 120,90 180,60 270,55 285,100 265,150 250,190 190,205 130,185'},
{id:'oldenburg',name:'Oldenburg',label:[340,160],points:'270,55 340,60 345,95 395,90 420,190 390,230 400,300 340,360 290,300 260,240 250,190 265,150 285,100'},
{id:'emsland',name:'Emsland',label:[210,280],points:'130,185 190,205 250,190 260,240 290,300 240,340 230,420 170,430 145,400 100,370 120,300'},
{id:'bentheim',name:'Bentheim',label:[105,440],points:'100,370 145,400 170,430 150,470 95,460 60,420 65,380'},
{id:'osnabrueck',name:'Osnabrück',label:[300,400],points:'240,340 290,300 340,360 400,420 370,500 290,510 230,480 170,430 230,420'}];
export const CITIES=[['Aurich',196,99],['Emden',142,129],['Leer',190,171],['Wilhelmshaven',322,81],['Oldenburg',342,198],['Papenburg',180,216],['Meppen',158,333],['Lingen',164,384],['Nordhorn',114,411],['Osnabrück',310,456]];
export const DISPATCHES=[
{id:'reconstruction',title:'Reconstruction of Emden and Wilhelmshaven',body:'The harbours lie damaged. The Cabinet asks which work should be studied first.',options:['Survey Emden first','Survey Wilhelmshaven first','Survey both together']},
{id:'un',title:'Delegation to the United Nations',body:'Frisia must appoint its delegation.',options:['Career diplomats','Parliamentary delegation','Defer the appointment']},
{id:'debt',title:'Ministry of Finance: Debt and Treasury',body:'National debt stands at USD 185 million against a treasury of USD 48 million.',options:['Acknowledge the report','Request a fuller audit']}];
export const CABINET=['Prime Minister','Finance','Foreign Affairs','Interior','Defence'];
