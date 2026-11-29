'use client';
import dynamic from 'next/dynamic';
import {useEffect} from 'react';
import {GameHUD} from '@/components/hud/GameHUD';
import {useGameStore} from '@/store/gameStore';
const PhaserGame=dynamic(()=>import('@/game/PhaserGame'),{ssr:false});
export default function KizilkureParkuruPage(){const reset=useGameStore((state)=>state.reset);useEffect(()=>{reset();},[reset]);return <GameHUD><PhaserGame/></GameHUD>;}
