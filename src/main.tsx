import React, {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Arena} from './scene';
import {techniques,type Technique} from './motion';
import './style.css';
import {Chat} from './Chat';
function App(){
 const mount=useRef<HTMLDivElement>(null),arena=useRef<Arena|null>(null);const [selected,setSelected]=useState<Technique>(techniques[0]);const [playing,setPlaying]=useState(false);const [progress,setProgress]=useState(0);const [speed,setSpeed]=useState(1);const [repeat,setRepeat]=useState(false);const [ready,setReady]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{try{const a=new Arena(mount.current!,setError);arena.current=a;a.technique=techniques[0];a.onProgress=(p,r)=>{setProgress(p);setPlaying(r);};setReady(true);return()=>a.dispose();}catch(e){setError('3D 화면을 시작할 수 없습니다. WebGL을 지원하는 브라우저에서 하드웨어 가속을 확인해 주세요.');console.error(e);}},[]);
 const [sequence,setSequence]=useState<Technique[]>([]);
 const [index,setIndex]=useState(0);
 const revision=useRef(0);
 const select=(t:Technique)=>{revision.current++;setSequence([]);if(arena.current)arena.current.onClipEnd=()=>false;setSelected(t);arena.current?.select(t);};
 const playSequence=(clips:Technique[])=>{
   const a=arena.current;
   if(!a)return;
   let position=0;
   setSequence(clips);
   const start=()=>{setIndex(position);setSelected(clips[position]);a.select(clips[position]);};
   a.onClipEnd=()=>{
     if(position===clips.length-1 && !a.repeat)return false;
     position=(position+1)%clips.length; start(); return true;
   };
   start();
 };
 const cards=(side:0|1)=><aside className={'cards '+(side===0?'left':'right')} aria-label={side===0?'왼손 · 왼발':'오른손 · 오른발'}><div className="column-title"><span className={'dot '+(side?'white':'')}/>{side===0?'왼손 · 왼발':'오른손 · 오른발'}<small>{side===0?'LEFT':'RIGHT'}</small></div>{techniques.filter(t=>t.side===side).map((t,i)=><button key={t.id} className={'tech '+(selected.id===t.id?'active':'')} aria-pressed={selected.id===t.id} disabled={!ready||!!error} onClick={()=>select(t)}><span className="tech-number">0{i+1}</span><span className="tech-name"><small>{t.en}</small><strong>{t.name}</strong><span>{t.limb} · {t.kind==='middle'||t.kind==='low'?'KICK':'PUNCH'}</span></span><span className="tech-arrow">↗</span></button>)}</aside>;
 return <><header><a className="brand" href="./"><span className="brand-icon">S<span>/</span></span>STRIKE<span className="brand-light">LAB</span></a><span className="header-caption">KICKBOXING · MOTION EXPLORER</span><span className="demo-badge"><i/> INTERACTIVE 3D</span></header><main><section className="intro"><div><div className="eyebrow">THE SCIENCE OF EVERY STRIKE</div><h1>움직임을 보고,<br className="mobile-break"/> 기술을 이해하다<span>.</span></h1><p>카드를 선택하고, 모든 각도에서 킥복싱의 움직임을 탐색하세요.</p></div><div className="count"><strong>{String(techniques.length).padStart(2,'0')}</strong><span>TECHNIQUES<br/>ONE FIGHTER</span></div></section><Chat ready={ready&&!error} play={playSequence} sequence={sequence} index={index} revision={revision}/><section className="workspace" aria-label="기술 탐색"><div className="stage"><div className="stage-top"><span><i/> LIVE VIEWPORT</span><span>ORTHODOX / 오소독스</span></div><div ref={mount} className="canvas"/>{!ready&&!error&&<div className="loading" role="status">캐릭터 준비 중…</div>}{error&&<div className="loading error" role="alert">{error}<button onClick={()=>location.reload()}>다시 시도</button></div>}<div className="stage-caption"><span>PROCEDURAL ATHLETE / 01</span><small>드래그하여 회전 · 스크롤하여 확대</small></div><button className="reset" onClick={()=>arena.current?.resetCamera()} disabled={!ready||!!error}>↺ 시점 초기화</button></div>{cards(0)}{cards(1)}</section><section className="console"><div className="selection"><span className="eyebrow">SELECTED TECHNIQUE</span><h2>{selected.name}<span>{selected.limb}</span></h2><p>{selected.description}</p></div><div className="transport"><div className="buttons"><button className="play" disabled={!ready||!!error} onClick={()=>arena.current?.toggle()}>{playing?'Ⅱ 일시정지':'▶ 재생'}</button><button aria-label="다시 재생" disabled={!ready||!!error} onClick={()=>arena.current?.replay()}>↻</button><button aria-pressed={repeat} className={repeat?'enabled':''} onClick={()=>{setRepeat(!repeat);if(arena.current)arena.current.repeat=!repeat;}}>반복 {repeat?'ON':'OFF'}</button><label className="speed">속도 <select aria-label="재생 속도" value={speed} onChange={e=>{const v=Number(e.target.value);setSpeed(v);if(arena.current)arena.current.speed=v;}}><option value={.5}>0.5×</option><option value={1}>1×</option></select></label></div><div className="timeline"><div role="progressbar" aria-label="동작 진행률" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress*100)}><span style={{width:progress*100+'%'}}/></div><small>{progress===0?'READY':progress>=1?'COMPLETE':playing?'PLAYING':'PAUSED'}</small></div></div></section><footer><span>왼쪽 카드 = 캐릭터의 왼손·왼발 <b> / </b> 오른쪽 카드 = 캐릭터의 오른손·오른발</span><span>직접 제작한 단순화 모델 · 학습용 시각화 데모 · 전문 자세 교정용 아님</span></footer></main></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
