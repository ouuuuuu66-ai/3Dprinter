import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visibleMessages, visibleApprovals, commitRead, creditCheck, DAY, hasNotificationTabs, canAccessApproval, canManageChild } from '../src/services/domain.ts';
import { makeMessage } from '../src/config/rules.ts';
import type { Account, Approval } from '../src/types/index.ts';
const parent:Account={accountId:'parent',role:'parent',nickname:'家长',identityStatus:'verified',loginStatus:true,familyId:'f',permissions:['approve']};
const child:Account={accountId:'child',role:'child',nickname:'儿童',identityStatus:'unverified',loginStatus:true,familyId:'f',permissions:[]};
const basic:Account={...child,accountId:'basic',role:'basic',familyId:''};
const accounts=[parent,child,basic];
const approval:Approval={approvalId:'application',recipientAccountId:'parent',childAccountId:'child',familyId:'f',childName:'儿童',createdAt:Date.now(),status:'pending',validityStatus:true};
const now=Date.now();
test('账号、近30天和分类筛选作用于完整数据集',()=>{const items=[makeMessage('model_ok','parent',now,'a'),makeMessage('refund_ok','parent',now-DAY,'b'),makeMessage('model_ok','child',now,'c'),makeMessage('model_ok','parent',now-31*DAY,'d')];assert.deepEqual(visibleMessages(items,'parent',now).map(n=>n.notificationId),['a','b']);assert.deepEqual(visibleMessages(items,'parent',now,'credits').map(n=>n.notificationId),['b']);});
test('批量已读只提交点击时刻的ID，新消息保持未读且不改变排序',()=>{const a=makeMessage('model_ok','parent',now,'a'),b=makeMessage('image_ok','parent',now+1,'b');const result=commitRead([b,a],['a'],'parent');assert.equal(result[0].readStatus,false);assert.equal(result[1].readStatus,true);assert.equal(result[0].notificationId,'b');});
test('已读提交不能跨账号修改',()=>{const item=makeMessage('model_ok','child',now,'a');assert.equal(commitRead([item],['a'],'parent')[0].readStatus,false);});
test('未处理申请不过期，已处理申请按处理时间保留30天',()=>{const base={recipientAccountId:'parent' as const,childAccountId:'child' as const,familyId:'f',childName:'宇',createdAt:now-60*DAY,validityStatus:true};const items=[{...base,approvalId:'a',status:'pending' as const},{...base,approvalId:'b',status:'processed' as const,processedAt:now-29*DAY},{...base,approvalId:'c',status:'processed' as const,processedAt:now-30*DAY},{...base,approvalId:'d',status:'pending' as const,validityStatus:false}];assert.deepEqual(visibleApprovals(items,parent,now,accounts).map(a=>a.approvalId),['a','b']);assert.equal(visibleApprovals(items,child,now,accounts).length,0);});
test('积分校验先检查家庭余额，再检查儿童额度；不限量跳过额度',()=>{assert.equal(creditCheck(0,0,false),'balance');assert.equal(creditCheck(100,0,false),'quota');assert.equal(creditCheck(100,0,true),'ok');assert.equal(creditCheck(100,100,false),'ok');});
test('基础与儿童共用无Tab结构，只有已实名认证家长展示Tab',()=>{
  assert.equal(hasNotificationTabs(basic),false);
  assert.equal(hasNotificationTabs(child),false);
  assert.equal(hasNotificationTabs(parent),true);
  assert.equal(hasNotificationTabs({...parent,identityStatus:'unverified'}),false);
});
test('展示家长Tab不代表有审批权限',()=>{
  const noPermission={...parent,permissions:[]};
  assert.equal(hasNotificationTabs(noPermission),true);
  assert.equal(canAccessApproval(noPermission,approval,accounts),false);
  assert.deepEqual(visibleApprovals([approval],noPermission,now,accounts),[]);
});
test('具体申请须匹配收件人、家长家庭及儿童家庭',()=>{
  assert.equal(canAccessApproval(parent,approval,accounts),true);
  assert.equal(canAccessApproval(parent,{...approval,recipientAccountId:'basic'},accounts),false);
  assert.equal(canAccessApproval(parent,{...approval,familyId:'other'},accounts),false);
  assert.equal(canAccessApproval({...parent,familyId:'other'},approval,accounts),false);
  assert.equal(canAccessApproval(parent,approval,[parent,{...child,familyId:'other'}]),false);
  assert.equal(canAccessApproval(parent,approval,[parent]),false);
});
test('未认证、未登录和非家长账号均不能处理申请',()=>{
  for(const account of [{...parent,identityStatus:'unverified' as const},{...parent,loginStatus:false},child,basic]) {
    assert.equal(canAccessApproval(account,approval,accounts),false);
    assert.equal(canManageChild(account,child,'f'),false);
  }
});
test('基础与儿童使用相同筛选函数，个人已读不影响另一账号',()=>{
  const basicMessage=makeMessage('refund_ok','basic',now,'b');
  const childMessage=makeMessage('refund_ok','child',now,'c');
  const items=commitRead([basicMessage,childMessage],['b'],'basic');
  assert.equal(visibleMessages(items,'basic',now,'credits')[0].readStatus,true);
  assert.equal(visibleMessages(items,'child',now,'credits')[0].readStatus,false);
  assert.deepEqual(visibleMessages(items,'child',now,'creation'),[]);
});
import { formatMessageTime } from '../src/utils/messageTime.ts';
test('消息日期：今天时分、昨天、同年日期及近30天跨年补年份',()=>{
 const now=new Date(2027,0,5,10,32).getTime();
 assert.equal(formatMessageTime(new Date(2027,0,5,10,28).getTime(),now),'10:28');
 assert.equal(formatMessageTime(new Date(2027,0,4,9,0).getTime(),now),'昨天');
 assert.equal(formatMessageTime(new Date(2027,0,2,9,0).getTime(),now),'1月2日');
 const cross=makeMessage('model_ok','basic',new Date(2026,11,28,14,0).getTime(),'cross');
 assert.equal(visibleMessages([cross],'basic',now).length,1);
 assert.equal(formatMessageTime(cross.createdAt,now),'2026年12月28日');
 assert.equal(formatMessageTime(new Date(2026,11,31,10,0).getTime(),new Date(2027,0,1,10,0).getTime()),'昨天');
});
test('第二名儿童的审批按其自身家庭关系校验',()=>{
 const second:Account={...child,accountId:'child2',nickname:'小禾'};
 const request:Approval={...approval,childAccountId:'child2'};
 assert.equal(canAccessApproval(parent,request,[parent,child,second]),true);
 assert.equal(canAccessApproval(parent,request,[parent,child,{...second,familyId:'other'}]),false);
});
