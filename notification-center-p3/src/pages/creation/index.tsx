import { CreationResults } from '../../components/common/CreationResults';
import { CreationEditor } from '../../components/common/CreationEditor';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Cloud, Image, Paintbrush, Sparkles } from 'lucide-react';
import { AppHeader, Modal } from '../../components/common';
import { usePrototype } from '../../stores/usePrototype';
import { generationCosts } from '../../config/rules';
export default function Creation(){
 const s=usePrototype(),nav=useNavigate(),{pathname}=useLocation(),[query]=useSearchParams();
 const chat=pathname.endsWith('/chat'),task=s.generation?.owner===s.role?s.generation:null;
 const history=s.generationHistory.filter(t=>t.owner===s.role);
 const currentTask=chat&&(!query.get('taskId')||query.get('taskId')==='generation-'+task?.id)?task:null,generating=currentTask?.status==='generating';
 const [text,setText]=useState(chat?'':task?.prompt??'红色爱心钥匙扣'),[dialog,setDialog]=useState('');
 useEffect(()=>{const id=query.get('taskId')??'';if(chat&&!s.faults.locate&&!s.faults.deleted&&!history.some(t=>'generation-'+t.id===id&&t.deleted))s.confirmNavigation(id);},[chat,query.get('taskId'),s.pendingOpen?.id,s.faults.locate,s.faults.deleted]);
 const start=(kind:'image'|'model',prompt?:string)=>{
  const result=s.startGeneration(kind,prompt??(kind==='model'?(currentTask?.prompt??text):text));
  if(result==='balance'||result==='quota'){setDialog(result);return;}
  if(result!=='ok'){s.tell(({network:'提交失败，请重试',busy:'创作正在生成中，请稍等',input:'描述一下你的创意吧',login:'登录已失效，请先登录'} as Record<string,string>)[result]);return;}
  s.tell('创作任务已提交');nav('/creation/chat');
 };
 const send=()=>{if(s.faults.send||s.network==='offline'){s.tell('发送失败，请重试');return;}if(dialog==='balance'){if(s.notifications.some(n=>n.deduplicationKey==='recharge-request')){s.tell('已发送，请耐心等待');return;}s.emit('recharge','parent','recharge-request');}else{if(s.approvals.some(a=>a.status==='pending'&&a.validityStatus)){s.tell('已发送，请耐心等待');return;}s.emitApproval();}s.tell('发送成功');setDialog('');};
 return <div className={'app-page '+(chat?'reference-chat '+(history.length&&!generating?'has-results':''):'reference-creation')}>
  <AppHeader title="自由创作" back="/creation/space"/>
  <div className="app-scroll creation-page">
   {chat?<>{(!history.length||generating)&&<div className="chat-bubble"><svg viewBox="0 0 200 160" aria-label="爱心涂鸦"><path d="M96 140C-5 70 40-20 99 49C164-23 215 49 96 140"/></svg>{currentTask?.prompt??text}</div>}
    {generating?<><div className="generation-art"><span className="magic-star one">★</span><span className="magic-star two">✦</span><span className="magic-bubble one"/><span className="magic-bubble two"/><div className="magic-orbit"/><img src={'/assets/icons/notifications/'+(currentTask.kind==='image'?'image':'model')+'.png'} alt=""/><h2>{currentTask.kind==='image'?'正在把你的想法变成图片…':'正在把你的图片变成3D模型…'}</h2><p>AI 正在施展创作魔法，请稍等一下</p></div><p className="generation-background"><Cloud/>退出页面也不会中断生成</p></>:
    history.length&&currentTask?.status!=='failed'?<CreationResults target={query.get('taskId')??''} onGenerate={start}/>:<div className={'creation-result '+(query.get('taskId')&&!s.faults.deleted&&!s.faults.locate?'located':'')}><div className="model-preview"><Box/></div><h2>{s.faults.deleted?'创作会话':currentTask?.status==='failed'?'本次生成失败':currentTask?.kind==='image'?'图片画好啦':'3D 模型做好啦'}</h2><p>{s.faults.deleted?'此结果已被删除':s.faults.locate?'历史消息加载失败':currentTask?.status==='failed'?'可以重新发起创作':'你的创意，正在变成现实'}</p>{s.faults.locate?<button className="app-primary" onClick={()=>{s.setFault('locate',false);s.tell('已加载历史结果');}}>重试</button>:!s.faults.deleted&&currentTask?.status!=='failed'&&currentTask?.kind!=='model'&&<button className="app-primary" onClick={()=>start('model')}>生成3D模型 · {generationCosts.model} 积分</button>}</div>}
    <p className="creation-disclosure">ⓘ 内容由AI生成，禁止利用该功能从事违法活动</p>
   </>:<CreationEditor/>}
  </div>
  <div className="creation-composer">{chat&&<div className="chat-tools"><button onClick={()=>nav('/creation')}><Paintbrush/>涂鸦创作</button><button onClick={()=>nav('/creation?mode=upload')}><Image/>导入图片</button></div>}
   <textarea aria-label="创作描述" placeholder="和 AI 说说你的创意吧…" value={generating?'':text} disabled={generating} onChange={e=>setText(e.target.value)}/>
   <button className="app-primary" disabled={generating||!text.trim()} onClick={()=>start('image')}><Sparkles/>{chat?'发送':'开始创作'} · {generationCosts.image} 积分</button>
  </div>
  {dialog&&<Modal title={'温馨提示，'+(dialog==='balance'?'家庭积分不足':'创作额度不足')} confirm={dialog==='balance'?'去提醒':'去申请'} onConfirm={send} onClose={()=>setDialog('')}/>}
 </div>;
}
