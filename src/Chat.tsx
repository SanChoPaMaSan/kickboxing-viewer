import {useRef,useState} from 'react';
import {resolveCommand,validIds,type Result} from './command.mjs';
import {techniques,type Technique} from './motion';

export function Chat({ready,play,sequence,index,revision}:{ready:boolean;play:(clips:Technique[])=>void;sequence:Technique[];index:number;revision:{current:number}}){
  const [text,setText]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const requestId=useRef(0);
  async function submit(event:React.FormEvent){
    event.preventDefault();
    if(!text.trim() || !ready || busy) return;
    const id=++requestId.current;
    const version=revision.current;
    setBusy(true);
    let result:Result;
    try {
      const response=await fetch('./api/motion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:AbortSignal.timeout(10000)});
      if(!response.ok) throw Error();
      const data=await response.json();
      if(!validIds(data?.ids) || !['llm','fallback'].includes(data.mode)) throw Error();
      result=data;
    } catch {result=await resolveCommand(text);}
    if(id!==requestId.current) return;
    setBusy(false);
    if(version!==revision.current) {setMessage('카드에서 선택한 동작을 재생합니다.');return;}
    if(!result.ids.length){setMessage('동작을 확인해 주세요. 훅·어퍼컷·킥은 좌우를 지정하고 최대 8개까지 입력할 수 있어요.');return;}
    play(result.ids.map(id=>techniques.find(t=>t.id===id)!));
    setMessage(result.mode==='llm'?'LLM으로 해석했습니다.':'등록된 동작명으로 해석했습니다.');
  }
  return <section className="motion-chat" aria-label="동작 채팅"><form onSubmit={submit}>
    <label htmlFor="motion-command">동작 채팅</label>
    <div><input id="motion-command" value={text} maxLength={200} placeholder="왼손 잽 후 오른손 훅" onChange={e=>setText(e.target.value)}/>
    <button className="play" disabled={!ready || busy || !text.trim()}>{busy?'해석 중…':'순서대로 재생'}</button></div>
    </form><p role="status">{message}</p>{sequence.length>0 && <ol aria-label="재생 순서">{sequence.map((t,i)=><li key={i} aria-current={i===index?'step':undefined}>{i+1}. {t.limb} {t.name}</li>)}</ol>}</section>;
}
