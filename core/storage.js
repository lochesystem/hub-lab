const prefix='tt.hub.1.';
export function read(key,fallback){
 try{return JSON.parse(localStorage.getItem(prefix+key))??fallback}catch{return fallback}
}
export function write(key,value){
 try{localStorage.setItem(prefix+key,JSON.stringify(value));return true}catch{return false}
}
export const config=Object.assign({music:.36,fx:.7,ambient:.4,dead:.2,touch:'auto',size:1,opacity:.65,buzz:true,scheme:'xbox',buttons:{},intro:true},read('settings',{}));
export const save=()=>write('settings',config);
