'use client';
import { create } from 'zustand';
export type GameInput='left'|'right'|'jump';
export type GameCommand='PAUSE'|'RESUME'|'USE_ABILITY'|'NEXT_STAGE'|'RESTART';
type Envelope={id:number;type:GameCommand}|null;
type State={score:number;time:number;round:number;lives:number;abilities:number;isPaused:boolean;isFinished:boolean;gems:number;checkpoint:string;input:Record<GameInput,boolean>;command:Envelope;setSnapshot:(value:Partial<State>)=>void;setInput:(key:GameInput,pressed:boolean)=>void;sendCommand:(command:GameCommand)=>void;reset:()=>void};
const initial={score:0,time:0,round:1,lives:3,abilities:3,isPaused:false,isFinished:false,gems:0,checkpoint:'BAŞLANGIÇ',input:{left:false,right:false,jump:false},command:null as Envelope};
export const useGameStore=create<State>((set)=>({...initial,setSnapshot:(value)=>set(value),setInput:(key,pressed)=>set((state)=>({input:state.input[key]===pressed?state.input:{...state.input,[key]:pressed}})),sendCommand:(type)=>set((state)=>({command:{id:(state.command?.id??0)+1,type}})),reset:()=>set(initial)}));
