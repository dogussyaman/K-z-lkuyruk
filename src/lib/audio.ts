'use client';
import { Howl } from 'howler';
// Mevcut depodaki ses efektleri yeniden kullanılır.
const sounds={jump:new Howl({src:['/game-assets/sound/click.wav'],volume:.28,preload:true}),gem:new Howl({src:['/game-assets/sound/true.wav'],volume:.2,preload:true}),hit:new Howl({src:['/game-assets/sound/zartalanma.wav'],volume:.25,preload:true})};
export function playSound(name:keyof typeof sounds):void{if(typeof window!=='undefined')sounds[name].play();}
