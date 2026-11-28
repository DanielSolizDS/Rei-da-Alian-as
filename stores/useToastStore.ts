import {create} from 'zustand';
interface Toast {id:string;type:'success'|'error'|'info'|'warning';title:string;description?:string}
interface State {toasts:Toast[];addToast(v:Omit&lt;Toast,'id'>):void;removeToast(id:string):void}
export const useToastStore=create&lt;State>((set,get)=>({toasts:[],addToast:v=>{const id=crypto.randomUUID();set({toasts:[...get().toasts.slice(-4),{...v,id}]});setTimeout(()=>get().removeToast(id),5000);},removeToast:id=>set({toasts:get().toasts.filter(x=>x.id!==id)})}));
