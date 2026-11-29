import { AvatarBadge } from './AvatarBadge';
export type LeaderboardPlayer={name:string;time:number;isYou?:boolean};
export function LeaderboardRow({player,index}:{player:LeaderboardPlayer;index:number}){
 const tone=index===0?'border-amber-300/70 bg-amber-400/10':'border-white/5 bg-white/[.025]';
 return <div className={'flex items-center gap-3 rounded-2xl border px-3 py-2 '+tone}><span className={'w-5 text-center text-xs font-black '+(index===0?'text-amber-300':'text-violet-200')}>{index===0?'♛':index+1}</span><AvatarBadge name={player.name} crown={index===0}/><span className="min-w-0 flex-1 truncate text-sm font-bold">{player.name}</span>{player.isYou&&<span className="rounded-full bg-violet-500/30 px-2 py-1 text-[10px] font-black text-violet-100">Sen</span>}<span className="text-xs font-black tabular-nums text-amber-100">{player.time.toFixed(2)} sn</span></div>;
}
