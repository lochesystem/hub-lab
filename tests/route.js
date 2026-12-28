// Duration in 60 Hz frames, followed by held buttons. Replay at 120 Hz.
export const crossing='45r 20rj 76r 23rj 34r 17rj 4r 16rj 25r 17rj 4r 16rj 10rd 16r 20rj 8r 20rj 3r 21rj 19 17rj 5r 23rj 48r 21r 20';
export const actions={j:'jump',l:'left',r:'right',d:'dash',g:'guard',s:'down',x:'x',y:'y',q:'aim'};
export function* frames(plan){
 for(const block of plan.trim().split(/\s+/)){
  const [,length,keys]=block.match(/^(\d+)([a-z]*)$/);
  for(let i=0;i<Number(length);i++)yield keys;
 }
}
