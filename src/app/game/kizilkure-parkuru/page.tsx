'use client';
import dynamic from 'next/dynamic';
import {GameHUD} from '@/src/components/hud/GameHUD';

const PhaserGame=dynamic(()=>import('@/src/game/PhaserGame'),{ssr:false});
export default function KizilkureParkuruPage(){return <GameHUD><PhaserGame/></GameHUD>;}
