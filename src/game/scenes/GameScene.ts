import Phaser from 'phaser';
import { PLATFORMER_STAGES,PLATFORMER_BALL_RADIUS,PLATFORMER_GRAVITY,PLATFORMER_ACCELERATION,PLATFORMER_MAX_SPEED,PLATFORMER_JUMP_SPEED,type PlatformerStage } from '../data/platformer';
import { playSound } from '@/src/lib/audio';
import { useGameStore,type GameCommand,type GameInput } from '@/src/store/gameStore';
const SCALE=2,HEIGHT=520;

export class GameScene extends Phaser.Scene{
 private stageIndex=0;private stage!:PlatformerStage;private platforms!:Phaser.Physics.Arcade.StaticGroup;private hazards!:Phaser.Physics.Arcade.StaticGroup;private gems!:Phaser.Physics.Arcade.StaticGroup;private player!:Phaser.Physics.Arcade.Sprite;private legs!:Phaser.GameObjects.Graphics;
 private controls:Record<GameInput,boolean>={left:false,right:false,jump:false};private jumpWasDown=false;private paused=false;private pausedAt=0;private lastHitAt=0;private finished=false;private deaths=0;private collected=0;private checkpoint=0;private startedAt=0;private lastHudAt=0;private cursors!:Phaser.Types.Input.Keyboard.CursorKeys;private keys!:Record<'A'|'D'|'W',Phaser.Input.Keyboard.Key>;
 constructor(){super('GameScene');}
 init(data:{stageIndex?:number}):void{this.stageIndex=data.stageIndex??0;}
 create():void{
  this.cursors=this.input.keyboard!.createCursorKeys();this.keys=this.input.keyboard!.addKeys('A,D,W') as typeof this.keys;this.createFoxTexture();this.buildStage();
  this.input.keyboard?.on('keydown-ESC',()=>this.handleCommand('PAUSE'));this.input.keyboard?.on('keydown-SPACE',()=>{this.controls.jump=true;});this.input.keyboard?.on('keyup-SPACE',()=>{this.controls.jump=false;});
 }
 setControls(value:Record<GameInput,boolean>):void{this.controls=value;}
 handleCommand(command:GameCommand):void{
  if(command==='PAUSE')this.setPaused(true);
  if(command==='RESUME')this.setPaused(false);
  if(command==='USE_ABILITY'&&!this.finished&&!this.paused){const body=this.player.body as Phaser.Physics.Arcade.Body;body.setVelocityY(-PLATFORMER_JUMP_SPEED*60*SCALE*1.18);playSound('jump');}
  if(command==='NEXT_STAGE')this.scene.restart({stageIndex:(this.stageIndex+1)%PLATFORMER_STAGES.length});
  if(command==='RESTART')this.scene.restart({stageIndex:this.stageIndex});
 }
 private setPaused(value:boolean):void{if(value===this.paused)return;if(value){this.pausedAt=this.time.now;this.physics.world.pause();}else{if(this.pausedAt)this.startedAt+=this.time.now-this.pausedAt;this.pausedAt=0;this.physics.world.resume();}this.paused=value;useGameStore.getState().setSnapshot({isPaused:value});}
 private createFoxTexture():void{
  if(this.textures.exists('kizilkuyruk-fox'))return;const g=this.make.graphics({x:0,y:0});
  g.fillStyle(0x7b2b35);g.fillEllipse(22,48,39,22);g.fillStyle(0xf47732);g.fillEllipse(25,39,36,23);g.fillStyle(0xffe8ce);g.fillEllipse(13,31,20,15);
  g.fillStyle(0xf47732);g.fillTriangle(43,29,48,3,59,27);g.fillTriangle(60,26,76,5,77,34);g.fillStyle(0xf5a0a0);g.fillTriangle(48,23,50,11,55,24);g.fillTriangle(65,25,73,12,73,27);
  g.fillStyle(0xf47732);g.fillEllipse(62,36,37,31);g.fillStyle(0xffead8);g.fillEllipse(69,47,23,13);g.fillStyle(0x20162b);g.fillEllipse(69,31,4,7);g.fillCircle(79,43,3);g.generateTexture('kizilkuyruk-fox',92,64);g.destroy();
 }
 private buildStage():void{
  this.stage=PLATFORMER_STAGES[this.stageIndex];this.finished=false;this.paused=false;this.deaths=0;this.collected=0;this.checkpoint=this.stage.startX;this.startedAt=this.time.now;
  this.physics.world.setBounds(0,0,this.stage.length*SCALE,HEIGHT+160);this.physics.world.gravity.y=PLATFORMER_GRAVITY*60*60*SCALE;
  const bg=this.add.graphics();bg.fillGradientStyle(0x0b0a32,0x17104e,0x39217b,0x170d3d,1);bg.fillRect(0,0,this.stage.length*SCALE,HEIGHT+160);
  for(let i=0;i<70;i++){const x=(i*173+47)%(this.stage.length*SCALE),y=22+((i*67)%170);bg.fillStyle(0xffffff,.28+(i%4)*.12);bg.fillCircle(x,y,i%7===0?2.4:1.3);}
  bg.fillStyle(0xffe6a8,.13);bg.fillCircle(this.stage.length*SCALE-150,92,54);bg.fillStyle(0xffefc5,.92);bg.fillCircle(this.stage.length*SCALE-150,92,37);
  for(let i=0;i<Math.ceil(this.stage.length/170);i++){const x=i*340-50;bg.fillStyle(0x25145d,.62);bg.fillTriangle(x,355,x+105,170+(i%3)*22,x+210,355);bg.fillStyle(0x170f42,.7);bg.fillTriangle(x+90,370,x+185,205+(i%2)*25,x+280,370);}
  this.platforms=this.physics.add.staticGroup();
  this.stage.platforms.forEach((p)=>{const x=p.x*SCALE,y=p.y*SCALE,w=p.width*SCALE,h=p.height*SCALE;const block=this.add.rectangle(x+w/2,y+h/2,w,h,0x33205f).setStrokeStyle(2,0x9b65ff,.72);this.platforms.add(block);const body=block.body as Phaser.Physics.Arcade.StaticBody;body.setSize(w,h);body.updateFromGameObject();this.add.rectangle(x+w/2,y+5,Math.max(8,w-8),12,0x57d88e).setStrokeStyle(1,0xbaffbb,.8);for(let d=0;d<Math.floor(p.width/48);d++)this.add.circle(x+48+d*96,y+68,15,0x594184,.65);});
  this.hazards=this.physics.add.staticGroup();
  this.stage.hazards.forEach((h)=>{const x=h.x*SCALE,y=h.y*SCALE,w=h.width*SCALE;const spike=this.add.triangle(x+w/2,y-18,-w/2,18,0,-26,w/2,18,0xf45e7c).setStrokeStyle(2,0xffd0a6,.9);this.hazards.add(spike);const body=spike.body as Phaser.Physics.Arcade.StaticBody;body.setSize(w*.82,32);body.setOffset(w*.09,8);body.updateFromGameObject();});
  this.gems=this.physics.add.staticGroup();
  this.stage.gems.forEach((gem)=>{const item=this.add.circle(gem.x*SCALE,gem.y*SCALE,13,0xffcf48).setStrokeStyle(3,0xfff1a7);this.gems.add(item);const body=item.body as Phaser.Physics.Arcade.StaticBody;body.setCircle(13);body.updateFromGameObject();this.tweens.add({targets:item,y:item.y-8,yoyo:true,repeat:-1,duration:760});});
  this.add.rectangle(this.stage.finishX*SCALE,120,5,140,0xfff2d2);this.add.triangle(this.stage.finishX*SCALE+29,70,-1,-20,52,0,-1,20,0xffb52e);this.add.rectangle(this.stage.finishX*SCALE,190,54,14,0x4a2d66);
  this.player=this.physics.add.sprite(this.stage.startX*SCALE,(this.stage.platforms[0].y-PLATFORMER_BALL_RADIUS)*SCALE,'kizilkuyruk-fox').setDepth(10);this.legs=this.add.graphics().setDepth(9);
  const body=this.player.body as Phaser.Physics.Arcade.Body;body.setCircle(22,20,16);body.setMaxVelocity(PLATFORMER_MAX_SPEED*60*SCALE,1600);body.setAccelerationX(PLATFORMER_ACCELERATION*60*SCALE);body.setDragX(7800);body.setCollideWorldBounds(false);
  this.physics.add.collider(this.player,this.platforms);this.physics.add.overlap(this.player,this.hazards,()=>this.respawn());
  this.physics.add.overlap(this.player,this.gems,(_player,gem)=>{const target=gem as Phaser.GameObjects.Arc;this.gems.remove(target,true,true);this.collected++;const store=useGameStore.getState();store.setSnapshot({gems:this.collected,score:store.score+10});playSound('gem');});
  this.cameras.main.setBounds(0,0,this.stage.length*SCALE,HEIGHT+80);this.cameras.main.startFollow(this.player,true,.12,.12);this.cameras.main.setDeadzone(360,180);
  useGameStore.getState().setSnapshot({round:this.stageIndex+1,score:0,time:0,gems:0,checkpoint:'BAŞLANGIÇ',isPaused:false,isFinished:false,lives:3,abilities:3});
 }
 private respawn():void{if(this.lastHitAt&&this.time.now-this.lastHitAt<650)return;this.lastHitAt=this.time.now;const body=this.player.body as Phaser.Physics.Arcade.Body;const support=[...this.stage.platforms].reverse().find((p)=>this.checkpoint>=p.x&&this.checkpoint<=p.x+p.width);const top=support?.y??this.stage.platforms[0].y;this.player.setPosition(this.checkpoint*SCALE,(top-PLATFORMER_BALL_RADIUS)*SCALE);body.setVelocity(0,0);body.setAccelerationX(0);this.deaths++;useGameStore.getState().setSnapshot({lives:Math.max(0,3-this.deaths)});playSound('hit');}
 update(time:number):void{
  if(!this.player?.body||this.paused||this.finished)return;const body=this.player.body as Phaser.Physics.Arcade.Body;
  const left=this.cursors.left.isDown||this.keys.A.isDown||this.controls.left,right=this.cursors.right.isDown||this.keys.D.isDown||this.controls.right;
  body.setAccelerationX(left===right?0:left?-PLATFORMER_ACCELERATION*60*SCALE:PLATFORMER_ACCELERATION*60*SCALE);
  const jump=this.cursors.up.isDown||this.keys.W.isDown||this.controls.jump;if(jump&&!this.jumpWasDown&&body.blocked.down){body.setVelocityY(-PLATFORMER_JUMP_SPEED*60*SCALE);playSound('jump');}this.jumpWasDown=jump;
  if(this.player.y>HEIGHT+60)this.respawn();
  const checkpoint=this.stage.checkpoints.find((x)=>this.player.x/SCALE>=x&&this.checkpoint<x);
  if(checkpoint!==undefined){this.checkpoint=checkpoint;useGameStore.getState().setSnapshot({checkpoint:'KONTROL '+(this.stage.checkpoints.indexOf(checkpoint)+1)});playSound('gem');}
  if(this.player.x>=this.stage.finishX*SCALE-40){this.finished=true;useGameStore.getState().setSnapshot({isFinished:true,isPaused:false});}
  if(time-this.lastHudAt>100){this.lastHudAt=time;useGameStore.getState().setSnapshot({time:(time-this.startedAt)/1000,gems:this.collected});}
  this.player.setAngle(Phaser.Math.Clamp(body.velocity.x/30,-10,10));\n  const run=Math.min(1,Math.abs(body.velocity.x)/180),swing=Math.sin(time/75)*run*10;this.legs.clear();if(run>.04){this.legs.lineStyle(6,0x7b2b35,1);this.legs.beginPath();this.legs.moveTo(this.player.x-7,this.player.y+18);this.legs.lineTo(this.player.x-7-swing,this.player.y+31);this.legs.moveTo(this.player.x+10,this.player.y+18);this.legs.lineTo(this.player.x+10+swing,this.player.y+31);this.legs.strokePath();}
 }
}
