import { useLayoutEffect, useRef } from 'react';
import { ChevronRight, Settings, Home, BriefcaseBusiness, Lightbulb, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NotificationBell } from '../../components/common';
import { usePrototype } from '../../stores/usePrototype';
const scrolls:Record<string,number>={};
const works=[['rocket','星际小火箭'],['star','星星印章'],['dino','绿色三角龙'],['unicorn','彩虹独角兽']];
export default function Mine(){
 const s=usePrototype(),nav=useNavigate(),ref=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{if(ref.current)ref.current.scrollTop=scrolls[s.role]??0;},[s.role]);
 return <div className="app-page mine-page reference-mine">
 <header className="mine-header"><span>我的</span><div className="mine-actions"><NotificationBell/><button aria-label="设置" onClick={()=>s.tell('设置页面待接入')}><Settings/></button></div></header>
 <div className="app-scroll" ref={ref} onScroll={e=>scrolls[s.role]=e.currentTarget.scrollTop}>
 <div className="mine-profile"><img src="/assets/illustrations/mine/avatar.png" alt="头像"/><strong>{s.role==='basic'?'ugee9284':s.accounts.find(a=>a.accountId===s.role)?.nickname}</strong><ChevronRight/></div>
 <div className="mine-promos"><button className="mine-promo mine-recharge" onClick={()=>nav('/wallet/recharge')}><strong>积分充值</strong><small>当前积分</small><b>{s.credits.availableBalance}</b><span className="promo-coin">☆</span><em>去充值 <ChevronRight/></em></button><button className="mine-promo mine-family" onClick={()=>s.role==='parent'?nav('/family/credits'):s.tell('当前账号无管理权限')}><strong>家庭管理</strong><small>查看家庭与成员</small><img src="/assets/illustrations/mine/family.png" alt="家庭"/></button></div>
 <div className="mine-shortcuts">{['我的创作','我的收藏','模型视频','打印记录','我的切片'].map((label,i)=><button key={label} className={i===0?'active':''} onClick={()=>i<2?nav('/creation'):s.tell(label+'页面待接入')}><span>{['🎨','⭐','🎬','▣','🟪'][i]}</span>{label}</button>)}</div>
 <div className="mine-section-title"><h2>我的创作</h2><button onClick={()=>nav('/creation')}>查看全部 <ChevronRight/></button></div>
 <div className="mine-works">{works.map(([key,label])=><article className="mine-work" key={key}><img src={'/assets/illustrations/mine/'+key+'.png'} alt={label}/><h3>{label}</h3><button onClick={()=>s.tell('打印流程待接入')}>▣　去打印</button></article>)}</div>
 </div><nav className="app-bottom-nav">{[[Home,'模型库'],[BriefcaseBusiness,'工作台'],[Lightbulb,'创作'],[User,'我的']].map(([Icon,label])=>{const I=Icon as typeof Home;return <button key={String(label)} className={label==='我的'?'active':''} onClick={()=>label==='模型库'?nav('/home'):label==='创作'?nav('/creation/space'):label!=='我的'&&s.tell(String(label)+'页面待接入')}><I/>{String(label)}</button>;})}</nav>{s.modal==='login-expired'&&<div className="app-overlay login-expired-overlay"><section className="expired-dialog" role="dialog" aria-modal="true" aria-label="登录已失效"><img src="/assets/illustrations/login-bell.png" alt=""/><h2>登录已失效</h2><p>请先登录，登录成功后将自动进入<br/>通知页。</p><div><button onClick={()=>usePrototype.setState({modal:''})}>取消</button><button onClick={()=>{usePrototype.setState({modal:''});nav('/login');}}>去登录</button></div></section></div>}</div>;
}
