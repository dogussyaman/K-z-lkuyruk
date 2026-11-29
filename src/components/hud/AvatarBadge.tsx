export function AvatarBadge({name,crown=false}:{name:string;crown?:boolean}){
 const initials=name.trim().split(/\s+/).slice(0,2).map((part)=>part[0]?.toLocaleUpperCase('tr-TR')).join('');
 const tone=crown?'border-amber-300 bg-amber-400/20 text-amber-100':'border-violet-300/50 bg-violet-500/20 text-violet-100';
 return <span className={'relative grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xs font-black '+tone}>{initials||'K'}{crown&&<span className="absolute -right-1 -top-2 text-sm">♛</span>}</span>;
}
