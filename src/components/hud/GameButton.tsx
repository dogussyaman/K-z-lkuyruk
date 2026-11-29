import type { ButtonHTMLAttributes,ReactNode } from 'react';
type Props=ButtonHTMLAttributes<HTMLButtonElement>&{children:ReactNode;tone?:'gold'|'violet'|'quiet'};
export function GameButton({children,tone='violet',className='',...props}:Props){
 const tones={gold:'bg-gradient-to-b from-[#ffd76c] to-[#ff922c] text-[#39152c] border-[#ffe8a5] gold-glow',violet:'bg-gradient-to-b from-[#a96bff] to-[#7134d8] text-white border-[#d1a9ff] violet-glow',quiet:'bg-white/5 text-white border-white/10 hover:bg-white/10'};
 return <button className={'inline-flex items-center justify-center gap-2 rounded-2xl border px-5 py-3 font-black transition active:scale-[.97] disabled:opacity-50 '+tones[tone]+' '+className} {...props}>{children}</button>;
}
