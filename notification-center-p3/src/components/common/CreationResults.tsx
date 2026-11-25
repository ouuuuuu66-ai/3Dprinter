import { useEffect, useRef, useState } from 'react';
import { Printer, RotateCcw, Trash2 } from 'lucide-react';
import { generationCosts } from '../../config/rules';
import { usePrototype } from '../../stores/usePrototype';
import { Modal } from '.';

export function CreationResults({target,onGenerate}:{target:string;onGenerate:(kind:'image'|'model',prompt:string)=>void}){
 const s=usePrototype(),refs=useRef<Record<string,HTMLElement|null>>({}),root=useRef<HTMLDivElement>(null),[deleting,setDeleting]=useState(''),[highlight,setHighlight]=useState('');
 const items=s.generationHistory.filter(t=>t.owner===s.role&&t.status==='success'),id=target.replace(/^generation-/,''),deleted=s.faults.deleted||items.some(t=>t.id===id&&t.deleted);
 useEffect(()=>{
  if(s.faults.locate||deleted)return;
  const pane=root.current?.closest('.app-scroll');
  const cancel=()=>{setHighlight('');clearTimeout(timer);};
  const timer=setTimeout(()=>setHighlight(''),2000);
  if(id&&refs.current[id]){refs.current[id]?.scrollIntoView({block:'center',behavior:'smooth'});setHighlight(id);}
  else {const last=items.filter(t=>!t.deleted).at(-1);if(last)refs.current[last.id]?.scrollIntoView({block:'end'});}
  const key=(e:Event)=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes((e as KeyboardEvent).key))cancel();};
  pane?.addEventListener('wheel',cancel,{passive:true});pane?.addEventListener('touchstart',cancel,{passive:true});pane?.addEventListener('keydown',key);
  return ()=>{clearTimeout(timer);pane?.removeEventListener('wheel',cancel);pane?.removeEventListener('touchstart',cancel);pane?.removeEventListener('keydown',key);};
 },[id,s.faults.locate,deleted]);
 if(deleted)return <div className="result-feedback"><h2>此结果已被删除</h2><p>可以继续发起新的创作</p></div>;
 if(s.faults.locate)return <div className="result-feedback"><p>历史消息加载失败</p><button onClick={()=>s.setFault('locate',false)}>重试</button></div>;
 return <div className="creation-history" ref={root}>{items.filter(t=>!t.deleted).map(t=><section className="creation-turn" key={t.id} ref={el=>{refs.current[t.id]=el;}}>
  <div className={'chat-bubble '+(t.prompt.includes('星')?'star-prompt':'')}>
   {t.prompt.includes('星')?<img src="/assets/illustrations/results/star.jpg" alt="星星人参考图"/>:<svg viewBox="0 0 200 160" aria-label="爱心涂鸦"><path d="M96 140C-5 70 40-20 99 49C164-23 215 49 96 140"/></svg>}{t.prompt}
  </div>
  <div className={'result-art-card '+(t.id===highlight?'located':'')} data-task-id={t.id}>
   <span className="ai-result-label">AI生成</span><img className="result-art" alt={t.prompt+(t.kind==='image'?'图片':'3D模型')} src={'/assets/illustrations/results/'+(t.prompt.includes('星')?'star':'heart')+'.jpg'}/>
   <button className="result-delete" aria-label={'删除'+t.prompt+(t.kind==='image'?'图片':'模型')} onClick={()=>setDeleting(t.id)}><Trash2/></button>
   <button className="result-action" onClick={()=>t.kind==='image'?onGenerate('model',t.prompt):s.tell('打印流程待接入')}>{t.kind==='model'?<><Printer/>打印</>:<>✦ 生成模型 <b>◉ {generationCosts.model}</b></>}</button>
  </div>
  <button className="result-regenerate" onClick={()=>onGenerate(t.kind,t.prompt)}><RotateCcw/>重新生成 <span>◉</span>{generationCosts[t.kind]}</button>
 </section>)}{deleting&&<Modal title="删除本次创作？" confirm="删除" onClose={()=>setDeleting('')} onConfirm={()=>{s.deleteGeneration(deleting);setDeleting('');}}/>}</div>;
}
