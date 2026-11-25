import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Account,Approval,BannerItem,Category,FamilyCredits,Fault,Log,MessageType,Notification,PendingReadOperation,Role } from '../types';
import { makeMessage, DAY, rules, generationCosts, refreshNotificationCopy } from '../config/rules';
import { findScene } from '../scenarios';
import { canShowBanner } from '../services/bannerPolicy';
import { seed, accounts } from '../mock/data';
import { canAccessApproval, canManageChild, commitRead, visibleMessages } from '../services/domain';
export interface Generation {id:string;owner:Role;kind:'image'|'model';status:'generating'|'success'|'failed';prompt:string;deleted?:boolean}
interface State {pendingOpen:{id:string;role:Role;taskId:string}|null;confirmNavigation:(taskId:string)=>void;activePath:string;displayedTransactionId:string;setPage:(path:string,transactionId?:string)=>void;enqueueBanner:(item:BannerItem)=>void;advanceBanners:()=>void;favoriteWorks:string[];generationHistory:Generation[];notificationStyle:'default'|'sparkle';deleteGeneration:(id:string)=>void;generationTasks:Partial<Record<Role,Generation>>;generation:Generation|null;startGeneration:(kind:'image'|'model',prompt:string)=>string;finishGeneration:(success:boolean)=>void;otherChildCredits:FamilyCredits;messageTabRequested:boolean;accounts:Account[];role:Role;now:number;notifications:Notification[];approvals:Approval[];credits:FamilyCredits;pendingReads:PendingReadOperation[];queue:BannerItem[];logs:Log[];network:'online'|'weak'|'offline';foreground:boolean;faults:Partial<Record<Fault,boolean>>;filter:Category;scenario:string;toast:string;drawer:boolean;modal:string;busy:boolean; switchRole:(role:Role)=>void; log:(text:string)=>void; tell:(text:string)=>void; tick:(ms:number)=>void; setFault:(key:Fault,on:boolean)=>void;setNetwork:(n:State['network'])=>void;setForeground:(f:boolean)=>void; emit:(type:MessageType,recipient?:Role,key?:string,refundAmount?:20|40)=>void; emitApproval:()=>void; dismissBanner:()=>void; read:(ids:string[],batch?:boolean)=>Promise<void>;sync:()=>void;process:(id:string)=>boolean;completeApproval:(id:string)=>void;setAccount:(role:Role,patch:Partial<Pick<Account,'identityStatus'|'familyId'|'permissions'>>)=>void; setCredits:(c:Partial<FamilyCredits>)=>void;reset:()=>void;loadScene:(id:string)=>void;}
let toastTimer:ReturnType<typeof setTimeout>;
const initial=()=>({pendingOpen:null as {id:string;role:Role;taskId:string}|null,activePath:'/notifications',displayedTransactionId:'',favoriteWorks:[] as string[],generationHistory:[] as Generation[],notificationStyle:'default' as const,generationTasks:{} as Partial<Record<Role,Generation>>,generation:null as Generation|null,otherChildCredits:{...seed(Date.now()).credits,childAccountId:'child2' as const,remainingQuota:30},messageTabRequested:false,accounts:structuredClone(accounts),role:'parent' as Role,now:Date.now(),...seed(Date.now()),pendingReads:[],queue:[],logs:[],network:'online' as const,foreground:true,faults:{},filter:'all' as Category,scenario:'messages-parent',toast:'',drawer:false,modal:'',busy:false});
export const usePrototype=create<State>()(persist((set,get)=>({ ...initial(),
confirmNavigation:taskId=>{const s=get(),p=s.pendingOpen;if(!p||p.role!==s.role||p.taskId!==taskId)return;const n=s.notifications.find(n=>n.notificationId===p.id);if(n?.category==='creation'&&(s.faults.locate||s.faults.deleted))return;set({pendingOpen:null});void get().read([p.id]);},
setPage:(activePath,displayedTransactionId='')=>set({activePath,displayedTransactionId}),
enqueueBanner:item=>{const s=get();if(!canShowBanner(item,s)){s.log('横幅未入队：页面/账号/状态条件不符，仅保留记录');return;}set({queue:[...s.queue,{...item,queueStatus:s.queue.length?'queued':'displaying',displayedAt:s.queue.length?undefined:s.now,remainingTime:rules.bannerDuration}]});s.log('横幅入队：'+item.messageId);},
advanceBanners:()=>{const s=get(),queue=[...s.queue];while(queue[0]&&queue[0].queueStatus!=='displaying'&&!canShowBanner(queue[0],s)){s.log('跳过队列消息：'+queue[0].messageId);queue.shift();}if(queue[0]?.queueStatus==='queued')queue[0]={...queue[0],queueStatus:'displaying',displayedAt:s.now,remainingTime:rules.bannerDuration};set({queue});},
deleteGeneration:id=>{const s=get(),task=s.generationHistory.find(t=>t.id===id&&t.owner===s.role);if(!task)return;if(s.network==='offline'||s.faults.navigation){s.tell('删除失败，请重试');return;}set({generationHistory:s.generationHistory.map(t=>t.id===id?{...t,deleted:true}:t)});s.tell('已删除本次创作');},
startGeneration:(kind,prompt)=>{const s=get(),cost=generationCosts[kind];
 if(s.faults.login)return 'login';
 if(s.network==='offline')return 'network';
 if(s.generation?.status==='generating'&&s.generation.owner===s.role)return 'busy';
 if(!prompt.trim())return 'input';
 if(s.credits.availableBalance<cost)return 'balance';
 if(s.role==='child'&&s.credits.quotaType!=='unlimited'&&s.credits.remainingQuota<cost)return 'quota';
 s.setCredits({availableBalance:s.credits.availableBalance-cost,...(s.role==='child'&&s.credits.quotaType==='custom'?{remainingQuota:s.credits.remainingQuota-cost,usedQuota:s.credits.usedQuota+cost}:{})});
 const task:Generation={id:crypto.randomUUID(),owner:s.role,kind,status:'generating',prompt};set({generation:task,generationTasks:{...s.generationTasks,[s.role]:task}});s.log('创作任务已提交，预占 '+cost+' 积分');return 'ok';
},
finishGeneration:success=>{const s=get(),task=s.generation;if(!task||task.status!=='generating')return;const updated:Generation={...task,status:success?'success':'failed'};set({generation:updated,generationHistory:[...s.generationHistory.filter(t=>t.id!==task.id),updated],generationTasks:{...s.generationTasks,[task.owner]:updated}});s.emit(task.kind==='image'?(success?'image_ok':'image_fail'):(success?'model_ok':'model_fail'),task.owner,'generation-'+task.id);s.log('Mock 创作任务'+(success?'成功':'失败')+'；退款由独立积分事件模拟');},
log:text=>set(s=>({logs:[...s.logs,{id:crypto.randomUUID(),time:s.now,text}].slice(-150)})),
tell:toast=>{clearTimeout(toastTimer);set({toast});toastTimer=setTimeout(()=>set({toast:''}),2600);},
switchRole:role=>{set({role,pendingOpen:null,generation:get().generationTasks[role]??null,messageTabRequested:true,queue:[],filter:'all',drawer:false,modal:'',toast:''});get().log(`切换账号：${role}，清空横幅队列`);get().sync();},
tick:ms=>{set(s=>({now:s.now+ms,queue:s.queue.map((q,i)=>i===0?{...q,remainingTime:q.remainingTime-ms}:q)}));if(get().queue[0]?.remainingTime<=0)get().dismissBanner();},
setForeground:foreground=>{set({foreground,...(!foreground?{queue:[]}: {})});get().log(foreground?'APP 恢复前台，不补弹':'APP 进入后台，清空横幅');},
setNetwork:network=>{set({network});get().log(`网络状态：${network}`);if(network==='online')get().sync();},
setFault:(key,on)=>{set(s=>({faults:{...s.faults,[key]:on}}));get().log(`${key} ${on?'开启':'恢复'}`);if(!on)get().sync();},
emit:(type,recipient,key,refundAmount)=>{const s=get(),role=recipient??(type==='recharge'?'parent':s.role),id=key??crypto.randomUUID();if(s.notifications.some(n=>n.deduplicationKey===id))return;const n=makeMessage(type,role,s.now,id,refundAmount);const related=[...s.generationHistory].reverse().find(t=>t.owner===role&&t.kind===(type.startsWith('image')?'image':'model')&&!t.deleted);if(related&&n.category==='creation'){n.taskId='generation-'+related.id;n.targetParams={taskId:n.taskId};}set({notifications:[n,...s.notifications]});s.log(`生成消息：${n.title} → ${role}`);get().enqueueBanner({messageId:id,sourceType:'notification',recipientAccountId:role,queueStatus:'queued',remainingTime:rules.bannerDuration});},
emitApproval:()=>{const s=get();if(s.approvals.some(a=>a.status==='pending'&&a.validityStatus&&a.childAccountId==='child')){s.tell('已发送，请耐心等待');return;}const approvalId=crypto.randomUUID();set({approvals:[{approvalId,recipientAccountId:'parent',childAccountId:'child',familyId:'family-001',childName:'小宇',createdAt:s.now,status:'pending',validityStatus:true},...s.approvals]});s.log('儿童额度申请 → 家长审批');get().enqueueBanner({messageId:approvalId,sourceType:'approval',recipientAccountId:'parent',queueStatus:'queued',remainingTime:rules.bannerDuration});},
dismissBanner:()=>{const q=get().queue[0];set(s=>({queue:s.queue.slice(1)}));get().advanceBanners();if(q)get().log('横幅出队：'+q.messageId);},
read:async(ids,batch=false)=>{const start=get(),role=start.role;set({busy:true});await new Promise(r=>setTimeout(r,start.network==='weak'?1100:350));const s=get(),failed=s.network!=='online'||s.faults[batch?'batchRead':'singleRead'];if(failed){if(batch)s.tell('已读失败，请重试');else{set(st=>({pendingReads:[...st.pendingReads,...ids.filter(id=>!st.pendingReads.some(p=>p.accountId===role&&p.notificationId===id)).map(id=>({operationId:`${role}:${id}`,accountId:role,notificationId:id,operationStatus:'pending' as const}))]}));s.log('单条已读待同步；保留已确认红点');}}else{set(st=>({notifications:commitRead(st.notifications,ids,role),queue:st.queue.filter(q=>q.sourceType==='approval'||!ids.includes(q.messageId))}));get().advanceBanners();s.log(`已读确认：${ids.length} 条（${role}）`);if(batch)s.tell('所有消息已标为已读');}set({busy:false});},
sync:()=>{const s=get();if(s.network!=='online'||s.faults.singleRead)return;const ids=s.pendingReads.filter(p=>p.accountId===s.role).map(p=>p.notificationId);if(!ids.length)return;set({notifications:commitRead(s.notifications,ids,s.role),pendingReads:s.pendingReads.filter(p=>p.accountId!==s.role),queue:s.queue.filter(q=>q.sourceType==='approval'||!ids.includes(q.messageId))});get().advanceBanners();s.log(`补交已读操作：${ids.length} 条`);},
process:id=>{
 const s=get(),a=s.approvals.find(a=>a.approvalId===id);
 if(!a){s.tell('该申请已失效');return false;}
 if(!canAccessApproval(selectCurrentAccount(s),a,s.accounts)){s.tell('无权处理该申请');return false;}
 if(!a.validityStatus||s.faults.familyDeleted||s.faults.childRemoved){set({approvals:s.approvals.filter(a=>a.approvalId!==id)});s.tell('该申请已失效');return false;}
 if(s.faults.navigation||s.network==='offline'){s.tell('暂时打不开，请再试一次');return false;}
 set({drawer:true});return true;
},
completeApproval:id=>{
 const s=get(),a=s.approvals.find(a=>a.approvalId===id);
 if(!s.drawer||!a||a.status!=='pending'||!a.validityStatus||!canAccessApproval(selectCurrentAccount(s),a,s.accounts)||s.faults.familyDeleted||s.faults.childRemoved)return;
 set({approvals:s.approvals.map(a=>a.approvalId===id?{...a,status:'processed',processedAt:s.now}:a)});
 s.log('额度抽屉已展示，申请标记为已处理');
},
setAccount:(role,patch)=>{set(s=>({accounts:s.accounts.map(a=>a.accountId===role?{...a,...patch}:a),drawer:false}));get().log('更新账号身份/权限/家庭关系：'+role);},
setCredits:c=>set(s=>({credits:{...s.credits,...c}})),
reset:()=>{set(initial());get().log('已恢复全部默认 Mock 数据');},
loadScene:id=>{get().reset();set({scenario:id});const definition=findScene(id),preset=definition?.preset??id;const [g,num]=preset.split('-'),i=Number(num);const route=definition?.route??(g==='banner'||g==='ui5'&&i===5?'/home':'/notifications');const [path,search]=route.split('?');get().setPage(path,new URLSearchParams(search).get('transactionId')??'');let role:Role='parent';if(g==='list')role=i===0?'child':'parent';if(g==='credits'&&i<7||g==='credits'&&i===9)role='child';set({role});const s=get();
 if(g==='ui5'){
 const d=new Date();d.setHours(10,32,0,0);const t=d.getTime(),role=i===1?'parent':'basic';set({role,now:t,credits:{...get().credits,availableBalance:150},filter:i===2||i===3?'creation':'all',notificationStyle:i===3?'sparkle':'default'});
 const rows:MessageType[]=['image_ok','refund_ok','model_ok'];set({notifications:[...get().notifications.filter(n=>n.recipientAccountId!==role),...rows.map((type,k)=>({...makeMessage(type,role,t-(k===0?240000:k===1?3720000:DAY),'ui5-'+k),readStatus:k!==0,...(type==='image_ok'?{taskId:'generation-ui5-image'}:type==='model_ok'?{taskId:'generation-ui5-model'}:{})}))]});
 if(i===1){const extra:Account={accountId:'child2',role:'child',nickname:'小禾',familyId:'family-001',permissions:[],identityStatus:'unverified',loginStatus:true};set({accounts:[...get().accounts,extra],approvals:[{approvalId:'ui5-he',recipientAccountId:'parent',childAccountId:'child2',familyId:'family-001',childName:'小禾',createdAt:t-64200000,status:'pending',validityStatus:true},{approvalId:'ui5-yu',recipientAccountId:'parent',childAccountId:'child',familyId:'family-001',childName:'小宇',createdAt:t-240000,status:'processed',processedAt:t-240000,validityStatus:true}]});}
 {const history:Generation[]=[{id:'ui5-model',owner:role,kind:'model',status:'success',prompt:'红色爱心钥匙扣'},{id:'ui5-image',owner:role,kind:'image',status:'success',prompt:'星星人'}];set({generationHistory:history});if(i===5)get().emit('image_ok',role,'library-image');}
 }
 if(g==='ui4'){
 const d=new Date();d.setHours(10,32,0,0);const t=d.getTime(),role=i===0||i===3?'parent':'basic';set({role,now:t,credits:{...get().credits,availableBalance:150}});
 const rows:MessageType[]=[...(i===3?['recharge' as const]:[]),'image_ok','refund_ok','model_ok'];
 set({notifications:[...get().notifications.filter(n=>n.recipientAccountId!==role),...rows.map((type,k)=>({...makeMessage(type,role,type==='recharge'?t:type==='image_ok'?t-240000:type==='refund_ok'?t-3720000:t-DAY,'ui4-'+k),readStatus:type==='refund_ok'||type==='model_ok'}))]});
 if(i===0){const extra:Account={accountId:'child2',role:'child',nickname:'小禾',familyId:'family-001',permissions:[],identityStatus:'unverified',loginStatus:true};set({accounts:[...get().accounts,extra],approvals:Array.from({length:6},(_,k)=>({approvalId:'ui4-approval-'+k,recipientAccountId:'parent' as const,childAccountId:k===1||k===4?'child2' as const:'child' as const,familyId:'family-001',childName:k===1||k===4?'小禾':'小宇',createdAt:k===0?t-120000:k===1?t-4620000:k===2?t-64200000:k===3?t-240000:k===4?t-69120000:t-8*DAY+12780000,status:k<3?'pending' as const:'processed' as const,processedAt:k<3?undefined:t-(k-3)*DAY,validityStatus:true}))});}
 if(i===2){set({faults:{batchRead:true}});void get().read(get().notifications.filter(n=>n.recipientAccountId===role).map(n=>n.notificationId),true);}
 if(i===5||i===6){get().startGeneration(i===5?'image':'model','红色爱心钥匙扣');}
 }
 if(g==='ui3'){
 const d=new Date();d.setHours(10,32,0,0);const t=d.getTime();const role=i>=5?'parent':'basic';
 set({role,now:t,credits:{...get().credits,availableBalance:150}});
 const rows:MessageType[]=[i===2?'image_fail':'image_ok',i===4?'refund_fail':'refund_ok','model_ok'];
 set({notifications:[...get().notifications.filter(n=>n.recipientAccountId!==role),...rows.map((type,k)=>({...makeMessage(type,role,t-(k===0?240000:k===1?3720000:DAY),'ui3-'+k),readStatus:k!==0}))]});
 if(i===0)set({faults:{login:true},modal:'login-expired'});
 if(i===7)set(st=>({notifications:st.notifications.map(n=>n.recipientAccountId===role?{...n,readStatus:true}:n)}));
 if(i>=5){const extra:Account={accountId:'child2',role:'child',nickname:'小禾',familyId:'family-001',permissions:[],identityStatus:'unverified',loginStatus:true};
 set({accounts:[...get().accounts.filter(a=>a.accountId!=='child2'),extra],approvals:[{approvalId:'ui3-yu',recipientAccountId:'parent',childAccountId:'child',familyId:'family-001',childName:'小宇',createdAt:t-240000,status:i===5?'processed':'pending',processedAt:i===5?t-240000:undefined,validityStatus:true},{approvalId:'ui3-he',recipientAccountId:'parent',childAccountId:'child2',familyId:'family-001',childName:'小禾',createdAt:t-18*3600000,status:'pending',validityStatus:true}]});}
}
 if(g==='ui2'){
 const now=new Date();now.setHours(10,32,0,0);if(i===4)now.setFullYear(2027,0,5);const t=now.getTime();const role=i===0?'parent':'basic';
 const types:MessageType[]=['image_ok','refund_ok',i===2?'model_fail':'model_ok'];
 const rows=types.map((type,k)=>({...makeMessage(type,role,t-(k===0?4*60000:k===1?62*60000:DAY),'ui2-'+k),readStatus:k!==0}));
 if(i===4)rows.push({...makeMessage('model_ok',role,new Date(2026,11,28,14,0).getTime(),'ui2-year'),readStatus:true});
 set({role,now:t,notifications:[...get().notifications.filter(n=>n.recipientAccountId!==role),...rows],approvals:get().approvals.map(a=>({...a,status:'pending',processedAt:undefined}))});
 if(i===1)void get().read(rows.map(n=>n.notificationId),true);
}
 if(g==='visual'){

 const now=new Date();now.setHours(10,32,0,0);const t=now.getTime();
 const role='basic';const types=['image_ok','refund_ok','model_ok','refund_ok'] as MessageType[];
 const rows=types.slice(0,i===0?4:3).map((type,index)=>({...makeMessage(type,role,t-(index===0?4*60000:index===1?62*60000:index===2?DAY:17*DAY),'visual-'+index),readStatus:index!==0}));
 if(rows[3])rows[3]=makeMessage('refund_ok',role,rows[3].createdAt,rows[3].notificationId,40);
 set({role,now:t,notifications:[...get().notifications.filter(n=>n.recipientAccountId!==role),...rows],credits:{...get().credits,availableBalance:150}});
}
 if(g==='entry'&&i===1)set(st=>({notifications:st.notifications.map(n=>({...n,readStatus:true}))}));
 if(g==='entry'&&i===3||g==='error'&&i===11)set({faults:{login:true}});
 if(g==='read')set({filter:i===1?'creation':i===2?'credits':'all',faults:i===5?{singleRead:true}:{}});
 if(g==='type'&&i<7){set({notifications:[]});s.emit((['image_ok','image_fail','model_ok','model_fail','refund_ok','refund_fail','recharge'] as MessageType[])[i]);set({queue:[]});}
 if(g==='approval'){if(i===2)set({drawer:true});if(i===1||i===3)set(st=>({approvals:st.approvals.filter(a=>a.status==='processed')}));if(i===4)set({faults:{childRemoved:true}});if(i===5)s.setCredits({quotaType:'unlimited'});if(i===6)set(st=>({now:st.now+31*DAY,approvals:st.approvals.filter(a=>a.status==='processed')}));}
 if(g==='banner'){set({activePath:'/home'});s.emit('model_ok');if(i===1){s.emit('image_ok');s.emit('refund_ok');}if(i===6)s.setForeground(false);}
 if(g==='error'){if(i<=2){set(st=>({notifications:st.notifications.filter(n=>n.recipientAccountId!==role||(i===1?n.category!=='creation':i===2?n.category!=='credits':false)),filter:i===1?'creation':i===2?'credits':'all'}));}if(i===3)set({approvals:[]});const f:Fault|undefined=({4:'initial',5:'pagination',6:'singleRead',7:'batchRead',8:'navigation',9:'locate',10:'deleted'} as Record<number,Fault>)[i];if(f)set({faults:{[f]:true}});}
 if(g==='credits'){if([1,4].includes(i))set({approvals:[]});if([0,2,3,5,6].includes(i))s.setCredits({availableBalance:0});if([1,2,4].includes(i))s.setCredits({remainingQuota:0});if(i===5)set({faults:{send:true}});if(i===6)s.emit('recharge','parent','recharge-request');if(i===7)s.emit('recharge','parent');if(i===8){set({approvals:[]});s.emitApproval();}}
 if(g==='space')set({role:'basic'});
 if(g==='locate'){const task:Generation={id:'ui5-image',owner:get().role,kind:'image',status:'success',prompt:'星星人',deleted:i===1};set({generationHistory:[task],faults:i===0?{locate:true}:{}});}
 if(g==='policy'){if(i===4||i===5){set({role:'parent',approvals:[]});get().emitApproval();}else if(i===2||i===3){if(i===3)set(st=>({notifications:[{...makeMessage('refund_ok',st.role,st.now-60000,'refund-current'),readStatus:true},...st.notifications]}));get().emit('refund_ok',get().role,i===2?'refund-current':'refund-other');}else get().emit('image_ok');}
 get().log('加载场景：'+(definition?.label??id));
}
}),{name:'notification-p3-v1',partialize:s=>({favoriteWorks:s.favoriteWorks,generationHistory:s.generationHistory,generationTasks:s.generationTasks,generation:s.generation,accounts:s.accounts,role:s.role,now:s.now,notifications:s.notifications,approvals:s.approvals,otherChildCredits:s.otherChildCredits,credits:s.credits,pendingReads:s.pendingReads}),version:3,migrate:(stored,version)=>{const previous=stored as Partial<State>;return {...previous,...(version<2?{accounts:structuredClone(accounts)}:{}),notifications:previous.notifications?.map(refreshNotificationCopy)??[]} as State;}}));
export const selectUnread=(s:State)=>visibleMessages(s.notifications,s.role,s.now).filter(n=>!n.readStatus).length;

export const selectCurrentAccount=(s:Pick<State,'role'|'accounts'>)=>s.accounts.find(a=>a.accountId===s.role);
export const selectCanManageChild=(s:Pick<State,'role'|'accounts'|'credits'|'faults'>)=>!s.faults.familyDeleted&&!s.faults.childRemoved&&canManageChild(selectCurrentAccount(s),s.accounts.find(a=>a.accountId===s.credits.childAccountId),s.credits.familyId);
