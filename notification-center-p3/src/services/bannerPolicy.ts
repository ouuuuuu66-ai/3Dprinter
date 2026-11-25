import type { Account, Approval, BannerItem, Notification, Role } from '../types';
import { canAccessApproval } from './domain';

export interface BannerContext {
 role:Role;foreground:boolean;activePath:string;displayedTransactionId:string;
 notifications:Notification[];approvals:Approval[];accounts:Account[];
}

// Evaluate on arrival and again when a queued item reaches the front.
// A banner already on screen keeps its remaining time across page changes.
export function canShowBanner(item:BannerItem,s:BannerContext){
 if(!s.foreground||item.recipientAccountId!==s.role)return false;
 if(item.sourceType==='approval'){
  const a=s.approvals.find(a=>a.approvalId===item.messageId);
  return !!a&&a.status==='pending'&&a.validityStatus&&s.activePath!=='/notifications'&&canAccessApproval(s.accounts.find(a=>a.accountId===s.role),a,s.accounts);
 }
 const n=s.notifications.find(n=>n.notificationId===item.messageId);
 if(!n||n.recipientAccountId!==s.role||n.readStatus||s.activePath==='/notifications')return false;
 if(n.category==='creation')return s.activePath!=='/creation/chat';
 if(n.messageType==='refund_fail')return false; // No confirmed banner rule supplied.
 if(n.messageType==='refund_ok')return !(s.activePath==='/wallet/transactions'&&!!n.transactionId&&n.transactionId===s.displayedTransactionId);
 return n.messageType==='recharge';
}
