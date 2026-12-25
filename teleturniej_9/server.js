
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const os = require("os");
const app = express(), server = http.createServer(app);
const io = new Server(server);
app.use(express.static("public"));
const rooms = new Map();
const code = () => Math.random().toString(36).slice(2,6).toUpperCase();
function cleanRoom(r){
  return {code:r.code, host:r.host, players:[...r.players.values()].map(p=>({id:p.id,name:p.name,score:p.score,ready:p.ready})), round:r.round, mode:r.mode, state:r.state};
}
function broadcast(r){io.to(r.code).emit("room",cleanRoom(r));}
io.on("connection", s=>{
  s.on("host", (_,cb)=>{
    let c=code(); while(rooms.has(c)) c=code();
    const r={code:c,host:s.id,players:new Map(),round:0,mode:"lobby",state:{message:"Czekamy na graczy"}};
    rooms.set(c,r); s.join(c); s.data.room=c; s.data.host=true; cb({code:c}); broadcast(r);
  });
  s.on("join", ({code:c,name},cb)=>{
    const r=rooms.get((c||"").toUpperCase());
    if(!r) return cb({error:"Nie znaleziono pokoju."});
    if(r.players.size>=9) return cb({error:"Pokój jest pełny (maks. 9 graczy)."});
    const p={id:s.id,name:(name||"Gracz").slice(0,18),score:0,ready:false};
    r.players.set(s.id,p); s.join(r.code); s.data.room=r.code; s.data.player=true;
    cb({ok:true}); broadcast(r);
  });
  s.on("ready",()=>{
    const r=rooms.get(s.data.room); if(!r) return;
    const p=r.players.get(s.id); if(p){p.ready=!p.ready; broadcast(r);}
  });
  s.on("startMode", mode=>{
    const r=rooms.get(s.data.room); if(!r||r.host!==s.id) return;
    if(r.players.size<2){s.emit("needPlayers",{message:"Do rozpoczęcia potrzeba co najmniej 2 graczy. Teraz jest: "+r.players.size});return;}
    r.mode=mode; r.round++; r.state={message:"Runda "+r.round, prompt:""};
    if(mode==="quiz") r.state={prompt:"Która planeta jest największa w Układzie Słonecznym?", options:["Mars","Jowisz","Wenus","Merkury"], answer:1};
    if(mode==="draw") r.state={prompt:"Narysuj: rakieta kosmiczna", strokes:[]};
    if(mode==="auction") r.state={prompt:"Licytacja: ile punktów postawisz na pytanie bonusowe?", bids:{}};
    if(mode==="tower") r.state={prompt:"Wieża skoków! Użyj ◀ ▶ i SKOK na telefonie.", tick:0};
    if(mode==="reflex") r.state={prompt:"Naciśnij przycisk, gdy ekran zrobi się zielony.", phase:"wait"};
    if(mode==="riddle") r.state={prompt:"Co ma klawisze, ale nie otwiera żadnych drzwi?", options:["Fortepian","Zamek","Mapa","Rower"], answer:0};
    broadcast(r); io.to(r.code).emit("mode", {mode,state:r.state});
  });
  s.on("answer", v=>{
    const r=rooms.get(s.data.room); if(!r||!r.players.has(s.id)) return;
    const p=r.players.get(s.id);
    if((r.mode==="quiz"||r.mode==="riddle") && Number(v)===r.state.answer) p.score+=100;
    if(r.mode==="auction"){p.score+=Math.max(0,Math.min(50,Number(v)||0));}
    if(r.mode==="reflex" && r.state.phase==="go") p.score+=50;
    broadcast(r);
  });
  s.on("draw", strokes=>{
    const r=rooms.get(s.data.room); if(!r||!r.players.has(s.id)) return;
    r.state.strokes=strokes; io.to(r.code).emit("drawing",strokes);
  });
  s.on("towerMove", dir=>{
    const r=rooms.get(s.data.room); if(!r||!r.players.has(s.id)) return;
    io.to(r.code).emit("towerMove",{id:s.id,dir});
  });
  s.on("reflexGo",()=>{
    const r=rooms.get(s.data.room); if(!r||r.host!==s.id) return;
    r.state.phase="go"; broadcast(r); io.to(r.code).emit("reflexGo");
  });
  s.on("next",()=>{
    const r=rooms.get(s.data.room); if(!r||r.host!==s.id) return;
    r.mode="lobby"; r.state={message:"Wybierz następną konkurencję"}; broadcast(r);
  });
  s.on("disconnect",()=>{
    const c=s.data.room, r=rooms.get(c); if(!r) return;
    if(r.players.delete(s.id)) broadcast(r);
    if(r.host===s.id){io.to(c).emit("closed"); rooms.delete(c);}
  });
});
const nets=Object.values(os.networkInterfaces()).flat().filter(x=>x && x.family==="IPv4" && !x.internal).map(x=>x.address);
const port=3000;
server.listen(port,"0.0.0.0",()=>console.log("TV/host: http://localhost:"+port+"\nTelefony: "+(nets[0]||"adres-komputera")+":"+port));
