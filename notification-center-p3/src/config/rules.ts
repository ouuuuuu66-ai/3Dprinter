import type { MessageType, Notification, Role } from '../types';
export const generationCosts={image:20,model:40} as const;
export const DAY=86400000;
export const rules={historyDays:30,bannerDuration:5000,pageSize:8,bannerPolicy:'confirmed-page-rules' as const};
// Highlighted pending locator limits/loading feedback and refund-failure banners are intentionally not implemented.
export const messageTypes:Record<MessageType,{title:string;summary:string;category:'creation'|'credits';route:string;label:string}>={
 image_ok:{title:'图片画好啦',summary:'继续制作 3D 模型',category:'creation',route:'/creation/chat',label:'2D 图片生成成功'},
 image_fail:{title:'图片生成失败',summary:'点击查看本次创作',category:'creation',route:'/creation/chat',label:'2D 图片生成失败'},
 model_ok:{title:'3D 模型做好啦',summary:'查看模型',category:'creation',route:'/creation/chat',label:'3D 模型生成成功'},
 model_fail:{title:'3D模型生成失败',summary:'点击查看本次创作',category:'creation',route:'/creation/chat',label:'3D 模型生成失败'},
 refund_ok:{title:'积分已退回',summary:'生成失败，已退回 20 积分',category:'credits',route:'/wallet/transactions',label:'积分退回成功'},
 refund_fail:{title:'积分退回遇到问题',summary:'20 积分尚未到账。',category:'credits',route:'/wallet/transactions',label:'积分退回异常'},
 recharge:{title:'家庭积分不足',summary:'小宇想继续创作，请查看积分余额。',category:'credits',route:'/wallet/recharge',label:'家庭充值提醒'}
};
export function normalizeRefundAmount(value:unknown):20|40{return value===40?40:20;}
export function notificationCopy(n:Notification){
 const title=messageTypes[n.messageType].title;
 const amount=normalizeRefundAmount(n.refundAmount??Number(n.summary.match(/(\d+)\s*积分/)?.[1]));
 const summary=n.messageType==='model_ok'?'查看模型':n.messageType==='refund_ok'?`生成失败，已退回 ${amount} 积分`:n.messageType==='refund_fail'?`${amount} 积分尚未到账。`:n.summary;
 return {title,summary};
}
export function refreshNotificationCopy(n:Notification):Notification {return {...n,...notificationCopy(n),...(n.messageType.startsWith('refund')?{refundAmount:normalizeRefundAmount(n.refundAmount??Number(n.summary.match(/(\d+)\s*积分/)?.[1]))}:{})};}
export function makeMessage(type:MessageType,role:Role,now:number,key:string,refundAmount:20|40=20):Notification { const c=messageTypes[type];return refreshNotificationCopy({notificationId:key,recipientAccountId:role,messageType:type,category:c.category,title:c.title,summary:c.summary,createdAt:now,readStatus:false,targetRoute:c.route,targetParams:{taskId:key},taskId:key,transactionId:type.startsWith('refund')?key:undefined,...(type.startsWith('refund')?{refundAmount:normalizeRefundAmount(refundAmount)}:{}),deduplicationKey:key}); }
export const faultLabels={initial:'首次加载失败',pagination:'分页加载失败',singleRead:'单条已读同步失败',batchRead:'批量已读失败',navigation:'消息跳转失败',login:'登录失效',deleted:'作品已删除',familyDeleted:'家庭已删除',childRemoved:'儿童已移出家庭',send:'提醒 / 申请发送失败',locate:'创作结果定位失败'};
