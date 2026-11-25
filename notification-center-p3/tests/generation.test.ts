import assert from 'node:assert/strict';
import { usePrototype as store } from '../src/stores/usePrototype';
const reset=()=>{store.getState().reset();store.getState().switchRole('child');store.getState().setCredits({availableBalance:100,remainingQuota:100,usedQuota:0,quotaType:'custom'});};
reset();
assert.equal(store.getState().startGeneration('image','红色爱心钥匙扣'),'ok');
assert.equal(store.getState().credits.availableBalance,80);
assert.equal(store.getState().credits.remainingQuota,80);
assert.equal(store.getState().startGeneration('image','重复'),'busy');
assert.equal(store.getState().credits.availableBalance,80);
store.getState().switchRole('parent');assert.equal(store.getState().generation,null);
store.getState().switchRole('child');assert.equal(store.getState().generation?.status,'generating');
store.getState().finishGeneration(true);store.getState().finishGeneration(true);
assert.equal(store.getState().notifications.filter(n=>n.deduplicationKey.startsWith('generation-')).length,1);
assert.equal(store.getState().startGeneration('model','红色爱心钥匙扣'),'ok');
assert.equal(store.getState().credits.availableBalance,40);
assert.equal(store.getState().credits.remainingQuota,40);
store.getState().finishGeneration(false);
assert.equal(store.getState().notifications[0].messageType,'model_fail');
reset();store.getState().setCredits({availableBalance:39,remainingQuota:0});
assert.equal(store.getState().startGeneration('model','作品'),'balance');
assert.equal(store.getState().credits.availableBalance,39);
store.getState().setCredits({availableBalance:100,remainingQuota:39});
assert.equal(store.getState().startGeneration('model','作品'),'quota');
store.getState().setCredits({quotaType:'unlimited'});
store.getState().setNetwork('offline');
assert.equal(store.getState().startGeneration('model','作品'),'network');
assert.equal(store.getState().credits.availableBalance,100);
store.getState().setNetwork('online');
assert.equal(store.getState().startGeneration('model','作品'),'ok');
assert.equal(store.getState().credits.availableBalance,60);
assert.equal(store.getState().credits.remainingQuota,39);
console.log('PASS: 20/40扣费、额度、不限量、余额优先、离线、重复提交、账号隔离与完成事件去重');

store.getState().loadScene('ui5-4');
assert.equal(store.getState().generationHistory.length,2);
store.getState().switchRole('child');
store.getState().deleteGeneration('ui5-image');
assert.equal(store.getState().generationHistory.find(t=>t.id==='ui5-image')?.deleted,undefined);
store.getState().switchRole('basic');store.getState().setNetwork('offline');
store.getState().deleteGeneration('ui5-image');
assert.equal(store.getState().generationHistory.find(t=>t.id==='ui5-image')?.deleted,undefined);
store.getState().setNetwork('online');store.getState().deleteGeneration('ui5-image');
assert.equal(store.getState().generationHistory.find(t=>t.id==='ui5-image')?.deleted,true);
store.getState().loadScene('ui5-5');
assert.equal(store.getState().queue.length,1);
store.getState().tick(5000);assert.equal(store.getState().queue.length,0);
store.getState().emit('image_ok');
assert.equal(store.getState().notifications[0].taskId,'generation-ui5-image');
store.getState().setForeground(false);assert.equal(store.getState().queue.length,0);
store.getState().setForeground(true);assert.equal(store.getState().queue.length,0);
console.log('PASS: 双结果历史、删除归属/离线保护、横幅5秒收起、后台不补弹、事件关联结果');

// Confirmed banner matrix: arrival and promotion are separate checkpoints.
store.getState().loadScene('banner-creation-block');
assert.equal(store.getState().queue.length,0);
const before=store.getState().notifications.length;
for(const type of ['image_fail','model_ok','model_fail'] as const)store.getState().emit(type);
assert.equal(store.getState().notifications.length,before+3);
store.getState().setPage('/home');assert.equal(store.getState().queue.length,0);

store.getState().loadScene('banner-refund-current');assert.equal(store.getState().queue.length,0);
assert.ok(store.getState().notifications.some(n=>n.transactionId==='refund-current'));
store.getState().loadScene('banner-refund-other');assert.equal(store.getState().queue.length,1);
store.getState().loadScene('banner-approval-notifications');assert.equal(store.getState().queue.length,0);
assert.equal(store.getState().approvals.filter(a=>a.status==='pending').length,1);
store.getState().loadScene('banner-approval-library');assert.equal(store.getState().queue[0].sourceType,'approval');

reset();store.getState().setPage('/home');
store.getState().emit('image_ok','child','first');
store.getState().emit('model_ok','child','second');
store.getState().emit('refund_ok','child','third');
assert.deepEqual(store.getState().queue.map(q=>q.messageId),['first','second','third']);
store.getState().tick(1000);store.getState().setPage('/notifications');
assert.equal(store.getState().queue[0].remainingTime,4000); // Current banner survives a page change.
store.getState().tick(4000);
assert.equal(store.getState().queue.length,0); // Waiting items are checked on promotion.
store.getState().setPage('/home');assert.equal(store.getState().queue.length,0);
assert.equal(store.getState().notifications.find(n=>n.notificationId==='second')?.readStatus,false);

reset();store.getState().setPage('/home');
store.getState().emit('image_ok','child','front');
store.getState().emit('refund_ok','child','same-refund');
store.getState().emit('refund_ok','child','other-refund');
store.getState().setPage('/wallet/transactions','same-refund');store.getState().dismissBanner();
assert.equal(store.getState().queue[0].messageId,'other-refund');
assert.equal(store.getState().queue[0].remainingTime,5000);

reset();store.getState().setPage('/home');
store.getState().emit('image_ok','child','read-first');store.getState().emit('model_ok','child','read-second');
await store.getState().read(['read-first']);assert.equal(store.getState().queue[0].messageId,'read-second');
await store.getState().read(['read-second'],true);assert.equal(store.getState().queue.length,0);
store.getState().emit('refund_fail','child','undefined-rule');assert.equal(store.getState().queue.length,0);
store.getState().emit('image_ok','parent','another-account');assert.equal(store.getState().queue.length,0);

store.getState().loadScene('banner-approval-library');store.getState().dismissBanner();
store.getState().emit('image_ok','parent','approval-front');
store.setState({approvals:[]});store.getState().emitApproval();
const approvalId=store.getState().approvals[0].approvalId;
assert.equal(store.getState().process(approvalId),true);store.getState().completeApproval(approvalId);
store.getState().dismissBanner();assert.equal(store.getState().queue.length,0);

const {scenarioGroups}=await import('../src/scenarios');
const scenarios=scenarioGroups.flatMap(g=>g.items);
assert.equal(new Set(scenarios.map(s=>s.id)).size,scenarios.length);
assert.ok(scenarioGroups.every(g=>!/(第.+批|最终批|最新 UI)/.test(g.title)));
assert.ok(scenarios.every(s=>!s.id.startsWith('ui')));
console.log('PASS: 横幅页面矩阵、FIFO出队复核、同笔退回、审批状态、已读移除、不补弹及功能场景去重；共'+scenarios.length+'个场景');

store.getState().setPage('/home');store.getState().emit('refund_ok',undefined,'refund-40-copy',40);
const refund40=store.getState().notifications.find(n=>n.notificationId==='refund-40-copy')!;
assert.equal(refund40.refundAmount,40);
assert.equal(refund40.summary,'生成失败，已退回 40 积分');
const {notificationCopy}=await import('../src/config/rules');
assert.equal(notificationCopy({...refund40,messageType:'refund_fail'}).summary,'40 积分尚未到账。');
const previousAccounts=store.getState().accounts.map(a=>({...a,permissions:[]}));
const migrated=await store.persist.getOptions().migrate!({accounts:previousAccounts,notifications:[{...refund40,refundAmount:undefined,summary:'已退回 10 积分',readStatus:true}]},2) as {accounts:unknown;notifications:typeof refund40[]};
assert.deepEqual(migrated.accounts,previousAccounts);
assert.equal(migrated.notifications[0].refundAmount,20);
assert.equal(migrated.notifications[0].readStatus,true);
console.log('PASS: 40积分退款数据与旧缓存迁移，仅允许20/40且保留账号权限和已读状态');
