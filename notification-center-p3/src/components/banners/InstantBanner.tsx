import { notificationCopy } from '../../config/rules';
import { Box, Image, Coins, ChevronRight, X } from 'lucide-react';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePrototype } from '../../stores/usePrototype';
import { useMessageNavigation } from '../../services/useMessageNavigation';
export function InstantBanner(){
 const s=usePrototype(),nav=useNavigate(),open=useMessageNavigation(),start=useRef(0),swiped=useRef(false),q=s.queue[0],n=q?.sourceType==='notification'?s.notifications.find(n=>n.notificationId===q.messageId):undefined,a=q?.sourceType==='approval'?s.approvals.find(a=>a.approvalId===q.messageId):undefined;
 if(!q||(!n&&!a)||!s.foreground)return null;
 const copy=n?notificationCopy(n):undefined;const title=copy?.title??'收到创作额度申请',summary=a?a.childName+'申请调整积分额度':n?.messageType==='image_ok'?'可以继续制作 3D 模型了':copy?.summary;
 const Icon=a?Coins:n?.category==='credits'?Coins:n?.messageType.startsWith('image')?Image:Box;
 const view=()=>{if(swiped.current){swiped.current=false;return;}s.dismissBanner();if(n)open(n);else if(a&&s.process(a.approvalId))nav('/family/credits?approvalId='+a.approvalId);};
 return <div className="instant-banner reference-banner" onPointerDown={e=>{start.current=e.clientY;swiped.current=false;}} onPointerUp={e=>{if(start.current-e.clientY>20){swiped.current=true;s.dismissBanner();}}}>
  <button className="banner-content" onClick={view}><span className="banner-icon"><Icon/></span><span><strong>{title}</strong><small>{summary}</small></span></button>
  <button className="banner-view" aria-label={'查看'+title} onClick={view}>查看 <ChevronRight/></button>
  <button className="banner-close" aria-label="收起横幅" onClick={s.dismissBanner}><X/></button>
 </div>;
}
