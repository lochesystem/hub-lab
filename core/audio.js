import {config} from './storage.js';
const clips={foot:[.06,.32],land:[.49,.35],swing:[1.04,.29],heavy:[1.59,.4],dash:[2.29,.41],hit:[3.04,.51],break:[3.69,.65],parry:[4.54,.83],jump:[5.6,.57],ui:[6.54,.29],ok:[7.13,.48]};
let ctx,buffer,bed,music,job;
const sources=new Set();
const bus={};
function sync(){
 if(ctx)for(const k of Object.keys(bus))bus[k].gain.setTargetAtTime(config[k],ctx.currentTime,.04);
}
function ambient(){
 if(!buffer||bed)return;
 bed=ctx.createBufferSource();bed.buffer=buffer;bed.loop=true;bed.loopStart=8.22;bed.loopEnd=19.7;bed.connect(bus.ambient);bed.start(0,8.22);
}
export const audio={
 unlock(){
  if(!window.AudioContext)return;
  if(!ctx){
   ctx=new AudioContext();
   for(const k of ['ambient','fx','music']){bus[k]=ctx.createGain();bus[k].connect(ctx.destination)}
   sync();
   music=new Audio(new URL('../assets/audio/treino.m4a',import.meta.url));music.loop=true;
   ctx.createMediaElementSource(music).connect(bus.music);
   job=fetch(new URL('../assets/audio/lab.m4a',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{buffer=b;ambient()}).catch(()=>{});
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  if(music.paused)music.play().catch(()=>{});
 },
 play(key,volume=1,rate=1){
  if(!buffer||!clips[key]||ctx.state!=='running'||sources.size>=22)return;
  const [t,d]=clips[key],src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffer;src.playbackRate.value=rate;gain.gain.value=volume;
  src.connect(gain).connect(bus.fx);src.onended=()=>sources.delete(src);sources.add(src);src.start(0,t,d);
 },
 stop(){for(const s of sources)s.stop();sources.clear()},
 suspend(){ctx?.suspend();music?.pause()},
 duck(down){if(ctx)bus.music.gain.setTargetAtTime(config.music*(down?.12:1),ctx.currentTime,.04)},
 sync,
 get context(){return ctx},
 connectRecording(dest){for(const b of Object.values(bus))b.connect(dest)}
};
