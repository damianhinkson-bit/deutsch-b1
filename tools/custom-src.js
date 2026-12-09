// Generated pictures for numbers, colours, days and months (keyed "word@theme").
const T=(t,sz=40,y=54)=>`<text x="60" y="${y}" class="i" font-size="${sz}" font-weight="800" text-anchor="middle">${t}</text>`;
const cal=(t,sz=22)=>`<rect class="o w" x="30" y="10" width="60" height="62" rx="7"/><path class="o p" d="M30 17a7 7 0 0 1 7-7h46a7 7 0 0 1 7 7v11H30Z"/><path class="o n" d="M44 4v12M76 4v12"/><text x="60" y="61" class="i" font-size="${sz}" font-weight="800" text-anchor="middle">${t}</text>`;
const dot=c=>`<circle class="o" cx="60" cy="40" r="28" style="fill:${c}"/>`;
const S={};
const num={null:0,eins:1,zwei:2,drei:3,vier:4,"fünf":5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,"zwölf":12,dreizehn:13,vierzehn:14,"fünfzehn":15,sechzehn:16,siebzehn:17,achtzehn:18,neunzehn:19,zwanzig:20,einundzwanzig:21,"dreißig":30,vierzig:40,"fünfzig":50,sechzig:60,siebzig:70,achtzig:80,neunzig:90,hundert:100,tausend:"1000"};
for(const k in num) S[k+"@zahl"]=T(num[k],44,56);
Object.assign(S,{"Million@zahl":T("1 000 000",22),"Milliarde@zahl":T("1 000 000 000",15),"erste@zahl":T("1.",44,56),"zweite@zahl":T("2.",44,56),"dritte@zahl":T("3.",44,56),"vierte@zahl":T("4.",44,56),
 "halb@zahl":T("½",48,58),"Viertel@zahl":T("¼",48,58),"circa@zahl":T("≈",48,58),"Meter@zahl":T("m",44,56),"Zentimeter@zahl":T("cm",40,56),"Kilometer@zahl":T("km",40,56),
 "Gramm@zahl":T("g",44,52),"Kilo@zahl":T("kg",40,56),"Pfund@zahl":T("500 g",30,52),"Liter@zahl":T("l",44,56),"Grad@zahl":T("°C",40,56),"Prozent@zahl":T("%",44,56)});
const days={Montag:"Mo",Dienstag:"Di",Mittwoch:"Mi",Donnerstag:"Do",Freitag:"Fr",Samstag:"Sa",Sonntag:"So"};
for(const k in days) S[k+"@zeit"]=cal(days[k],26);
"Januar,Februar,März,April,Mai,Juni,Juli,August,September,Oktober,November,Dezember".split(",").forEach(m=>S[m+"@zeit"]=cal(m.slice(0,3),22));
Object.assign(S,{"Wochenende@zeit":cal("Sa So",18),"Wochentag@zeit":cal("Mo–Fr",16),"Woche@zeit":cal("7",26),"Jahr@zeit":cal("365",20),"Tag@zeit":cal("24 h",18)});
const col={schwarz:"#1b1b1b",weiß:"#ffffff",grau:"#9aa3a5",rot:"#d23b30",blau:"#2a6fb0",gelb:"#f5cc2a",grün:"#2e8b57",braun:"#8a5a2b"};
for(const k in col) S[k+"@farbe"]=dot(col[k]);
S["Farbe@farbe"]=`<circle class="o" cx="44" cy="32" r="18" style="fill:#d23b30"/><circle class="o" cx="76" cy="32" r="18" style="fill:#2a6fb0"/><circle class="o" cx="60" cy="54" r="18" style="fill:#f5cc2a"/>`;
module.exports=S;
