'use client';
import {useEffect,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {motion} from 'framer-motion';
import {ArrowRight,Crown,Gamepad2,Heart,Plus,Star,Trophy} from 'lucide-react';
import {GlassPanel} from '@/src/components/hud/GlassPanel';
import {GameButton} from '@/src/components/hud/GameButton';
import {LeaderboardRow} from '@/src/components/hud/LeaderboardRow';
import {getSignedInName} from '@/src/lib/supabase';
const ranks=[{name:'TilkiMaster',time:58.2},{name:'KızılKuyruk16',time:61.42},{name:'FoxLegend',time:63.17},{name:'Doğuş',time:66.45,isYou:true}];
export default function HomePage(){
 const [name,setName]=useState('Oyuncu');
 useEffect(()=>{let active=true;void getSignedInName().then((value)=>{if(active&&value)setName(value);});return()=>{active=false;};},[]);
 return <main className="safe-screen mx-auto flex min-h-dvh w-full max-w-[1500px] flex-col gap-5 px-4 sm:px-6 lg:px-8">
  <header className="flex flex-wrap items-center justify-between gap-4 py-2"><Link href="/" className="flex items-center gap-3"><div className="grid h-14 w-14 place-items-center rounded-2xl border border-violet-300/40 bg-violet-500/15 text-3xl">🦊</div><div><div className="text-2xl font-black">Kızıl<span className="text-orange-300">kuyruk</span></div><div className="text-[10px] font-bold uppercase tracking-[.28em] text-violet-200/60">Birlikte daha eğlenceli</div></div></Link>
   <GlassPanel className="flex items-center gap-3 rounded-full px-4 py-2"><Crown className="text-amber-300" size={20}/><span className="text-sm font-bold">Hoş geldin, {name}!</span><span className="rounded-full bg-amber-400/15 px-3 py-1 text-sm font-black text-amber-200"><Star className="mr-1 inline" size={14}/>1250</span><button aria-label="Yıldız ekle" className="grid h-8 w-8 place-items-center rounded-full bg-violet-500/30"><Plus size={18}/></button></GlassPanel>
  </header>
  <motion.section initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.45}} className="glass relative grid min-h-[300px] overflow-hidden rounded-[32px] border-violet-400/30 p-5 sm:min-h-[390px] sm:grid-cols-[1.1fr_.9fr] sm:p-9">
   <div className="relative z-10 flex flex-col items-start justify-center gap-4"><span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-[.22em] text-amber-200">Gece ormanı seni çağırıyor</span><h1 className="max-w-xl text-4xl font-black leading-[1.04] sm:text-6xl">Koş, zıpla ve <span className="bg-gradient-to-r from-amber-200 to-orange-400 bg-clip-text text-transparent">Kızılkuyruk</span> ol!</h1><p className="max-w-lg text-sm leading-6 text-violet-100/70 sm:text-base">Kristal tünelleri aş, yıldızları topla ve parkurun şampiyonu ol.</p><Link href="/game/kizilkure-parkuru"><GameButton tone="gold" className="mt-1 px-7 py-4 text-base">Oyuna başla <ArrowRight size={19}/></GameButton></Link></div>
   <div className="relative hidden min-h-[270px] sm:block"><div className="absolute right-12 top-5 h-44 w-44 rounded-full bg-amber-100/80 blur-[1px] shadow-[0_0_85px_rgba(255,226,161,.35)]"/><Image src="/game-assets/fox_hero.jpg" alt="Kızılkuyruk tilki maskotu" fill priority className="relative z-10 object-contain drop-shadow-[0_25px_45px_rgba(255,100,35,.28)]"/></div>
  </motion.section>
  <section className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
   <GlassPanel className="p-4 sm:p-5"><div className="mb-4 flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Trophy className="text-amber-300"/><h2 className="text-lg font-black">Canlı Yarış Sırası</h2></div><span className="text-[10px] font-black text-emerald-300">● YEREL LİSTE</span></div><div className="space-y-2">{ranks.slice(0,3).map((player,index)=><LeaderboardRow key={player.name} player={player} index={index}/>)}</div><p className="mt-3 text-right text-xs text-violet-200/70">Tüm Sıralama →</p></GlassPanel>
   <GlassPanel className="flex flex-col justify-between gap-4 p-5"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-500/20 text-violet-200"><Gamepad2 size={25}/></div><div><h2 className="text-lg font-black">Oyun Modu</h2><p className="text-xs text-violet-200/60">Klasik Mod · Parkur</p></div></div><div className="rounded-2xl border border-violet-300/20 bg-gradient-to-br from-violet-500/20 to-transparent p-4"><div className="text-4xl">🏁</div><div className="mt-2 text-xl font-black">Kızılküre Parkuru</div><p className="mt-1 text-xs text-violet-100/65">3 etap · Kristaller · Engeller</p></div><Link href="/game/kizilkure-parkuru"><GameButton className="w-full">Oyun Başlat <ArrowRight size={18}/></GameButton></Link></GlassPanel>
  </section>
  <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-violet-400/15 py-5 text-xs text-violet-200/70"><div className="flex items-center gap-3"><Heart className="text-pink-400" size={18}/><b>Kızılkuyruk</b><span className="text-violet-400">|</span>Birlikte daha eğlenceli! 🦊</div><div className="flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/5 px-3 py-2"><span className="h-2 w-2 rounded-full bg-emerald-400"/>Sunucu Çevrimiçi</div></footer>
 </main>;
}
