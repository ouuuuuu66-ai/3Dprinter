import type { ReactNode } from 'react';
import { ArrowLeft, Bell, CheckCheck, ChevronDown, Inbox, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { selectUnread, usePrototype } from '../../stores/usePrototype';
export function AppHeader({title,back='/mine',right}:{title:string;back?:string;right?:ReactNode}){const nav=useNavigate();return <header className="app-header"><button aria-label="返回" onClick={()=>nav(back)}><ArrowLeft/></button><h1>{title}</h1><div>{right}</div></header>;}
export function NotificationBell(){const nav=useNavigate(),s=usePrototype(),unread=selectUnread(s);return <button className="bell" aria-label="进入通知" onClick={()=>{if(s.faults.login){usePrototype.setState({modal:'login-expired'});}else nav('/notifications?tab=messages');}}><Bell/>{unread>0&&<i className="red-dot"/>}</button>;}
export function EmptyState({text='还没有消息'}:{text?:string}){return <div className="empty"><div><Inbox/></div><p>{text}</p></div>;}
export function LoadError({retry}:{retry:()=>void}){return <div className="empty"><Inbox/><p>消息没加载出来，请重试</p><button className="app-primary" onClick={retry}>重试</button></div>;}
export function Toast(){const text=usePrototype(s=>s.toast);return text?<div className={"app-toast "+(text==='所有消息已标为已读'?'read-success':'')} role="status">{text==='所有消息已标为已读'&&<span className="toast-check">✓</span>}{text}</div>:null;}
export function Modal({title,confirm,onConfirm,onClose}:{title:string;confirm:string;onConfirm:()=>void;onClose:()=>void}){return <div className="app-overlay"><section role="dialog" aria-modal="true" className="app-modal"><h2>{title}</h2><div><button onClick={onClose}>取消</button><button className="app-primary" onClick={onConfirm}>{confirm}</button></div></section></div>;}
export function BottomSheet({children,onClose}:{children:ReactNode;onClose:()=>void}){return <div className="app-overlay sheet-overlay" onClick={onClose}><section role="dialog" aria-modal="true" aria-label="儿童积分额度" className="bottom-sheet" onClick={e=>e.stopPropagation()}><span className="sheet-handle"/><button className="sheet-close" aria-label="关闭抽屉" onClick={onClose}><X/></button>{children}</section></div>;}
export { CheckCheck,ChevronDown };
