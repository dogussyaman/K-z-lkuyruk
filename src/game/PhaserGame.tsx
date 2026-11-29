'use client';
import { useEffect,useRef } from 'react';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { useGameStore } from '@/src/store/gameStore';
export default function PhaserGame(){
 const hostRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{if(!hostRef.current)return;const game=new Phaser.Game({type:Phaser.AUTO,parent:hostRef.current,width:1000,height:520,backgroundColor:'#0b0828',scene:[BootScene,GameScene],physics:{default:'arcade',arcade:{debug:false,gravity:{x:0,y:0}}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH,width:1000,height:520},render:{antialias:true,pixelArt:false,powerPreference:'high-performance'},input:{activePointers:4}});
 const unsubscribe=useGameStore.subscribe((state,previous)=>{const scene=game.scene.getScene('GameScene') as GameScene|undefined;if(!scene?.sys.isActive())return;if(state.input!==previous.input)scene.setControls(state.input);if(state.command?.id!==previous.command?.id&&state.command)scene.handleCommand(state.command.type);});
 return()=>{unsubscribe();game.destroy(true);};},[]);
 return <div ref={hostRef} className="phaser-host h-full w-full overflow-hidden rounded-[22px]" aria-label="Kızılkuyruk parkur oyun alanı"/>;
}
