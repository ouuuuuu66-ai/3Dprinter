import { useNavigate } from 'react-router-dom';
import { usePrototype } from '../stores/usePrototype';
import type { Notification } from '../types';
export function useMessageNavigation(){const nav=useNavigate();return (n:Notification)=>{const s=usePrototype.getState();if(s.faults.navigation||s.network==='offline'){s.tell('暂时打不开，请再试一次');s.log('消息跳转失败，保留未读');return;}usePrototype.setState({pendingOpen:{id:n.notificationId,role:s.role,taskId:n.transactionId??n.taskId??''}});nav(n.targetRoute+(n.transactionId?'?transactionId='+encodeURIComponent(n.transactionId):n.taskId?'?taskId='+encodeURIComponent(n.taskId):''));s.log(`页面跳转：${n.targetRoute}`);};}
