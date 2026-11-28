const PREFIX='rda:v1:';
export const localKvRepo={
 get<T>(key:string,fallback:T):T{try{const raw=localStorage.getItem(PREFIX+key);return raw===null?structuredClone(fallback):JSON.parse(raw) as T;}catch{return structuredClone(fallback);}},
 set<T>(key:string,value:T):void{localStorage.setItem(PREFIX+key,JSON.stringify(value));},
 remove(key:string):void{localStorage.removeItem(PREFIX+key);},
 snapshot():Record<string,unknown>{const out:Record<string,unknown>=Object.create(null);for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(PREFIX)){const raw=localStorage.getItem(k);if(raw!==null)out[k.slice(PREFIX.length)]=JSON.parse(raw);}}return out;},
 clearAll():void{Object.keys(localStorage).filter(k=>k.startsWith(PREFIX)).forEach(k=>localStorage.removeItem(k));}
};
export class LocalStorageCollectionRepo<T extends {id:string}>{
 constructor(private kv:typeof localKvRepo,private key:string,private initial:T[]){}
 list():T[]{const data=this.kv.get(this.key,this.initial);return Array.isArray(data)?data:structuredClone(this.initial);}
 getAll():T[]{return this.list();}
 get(id:string):T|undefined{return this.list().find(x=>x.id===id);}
 replaceAll(items:T[]):void{this.kv.set(this.key,items);}
 upsert(item:T):void{const items=this.list();const i=items.findIndex(x=>x.id===item.id);if(i<0)items.push(item);else items[i]=item;this.replaceAll(items);}
 delete(id:string):void{this.replaceAll(this.list().filter(x=>x.id!==id));}
}
