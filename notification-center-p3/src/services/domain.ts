import type { Account, Approval, Category, Notification, Role } from '../types';
export const DAY=86400000;
export function visibleMessages(items:Notification[],role:Role,now:number,filter:Category='all'){return items.filter(n=>n.recipientAccountId===role&&n.createdAt<=now&&n.createdAt>=now-30*DAY&&(filter==='all'||n.category===filter)).sort((a,b)=>b.createdAt-a.createdAt);}
// Identity controls page structure; each approval requires further authorization.
export function hasNotificationTabs(account:Account|undefined){return account?.role==='parent'&&account.identityStatus==='verified';}
export function canManageChild(account:Account|undefined,child:Account|undefined,familyId:string){return !!(account&&hasNotificationTabs(account)&&account.loginStatus&&account.permissions.includes('approve')&&familyId&&account.familyId===familyId&&child?.role==='child'&&child.familyId===familyId);}
export function canAccessApproval(account:Account|undefined,approval:Approval,accounts:Account[]){return !!account&&approval.recipientAccountId===account.accountId&&canManageChild(account,accounts.find(a=>a.accountId===approval.childAccountId),approval.familyId);}
export function visibleApprovals(items:Approval[],account:Account|undefined,now:number,accounts:Account[]){return items.filter(a=>canAccessApproval(account,a,accounts)&&a.validityStatus&&(a.status==='pending'||(a.processedAt!==undefined&&now-a.processedAt<30*DAY)));}
export function commitRead(items:Notification[],ids:string[],role:Role){return items.map(n=>n.recipientAccountId===role&&ids.includes(n.notificationId)?{...n,readStatus:true}:n);}
export function creditCheck(balance:number,quota:number,unlimited:boolean,cost=20){return balance<cost?'balance':!unlimited&&quota<cost?'quota':'ok';}
