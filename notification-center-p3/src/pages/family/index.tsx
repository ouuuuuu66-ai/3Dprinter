import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppHeader, BottomSheet, EmptyState } from '../../components/common';
import { usePrototype, selectCurrentAccount, selectCanManageChild } from '../../stores/usePrototype';
import { canAccessApproval, canManageChild } from '../../services/domain';

export default function Family() {
  const s = usePrototype();
  const [query] = useSearchParams();
  const [quota, setQuota] = useState(String(s.credits.remainingQuota));
  const id = query.get('approvalId');
  const approval = s.approvals.find(a => a.approvalId === id);
  const childId=approval?.childAccountId??'child';
  const child=s.accounts.find(a=>a.accountId===childId);
  const credits=childId==='child2'?s.otherChildCredits:s.credits;
  const allowed = !s.faults.familyDeleted&&!s.faults.childRemoved&&canManageChild(selectCurrentAccount(s),child,credits.familyId) && (!id || !!approval && approval.validityStatus && canAccessApproval(selectCurrentAccount(s), approval, s.accounts));

  useEffect(() => {
    setQuota(String(credits.remainingQuota));
    if (allowed && s.drawer && id) s.completeApproval(id);
  }, [allowed, s.drawer, id, s.completeApproval]);

  function save() {
    // Revalidate at the mutation boundary, including when permissions changed with the drawer open.
    const current = usePrototype.getState();
    const record = current.approvals.find(a => a.approvalId === id);
    if (!canManageChild(selectCurrentAccount(current),current.accounts.find(a=>a.accountId===childId),credits.familyId)||current.faults.familyDeleted||current.faults.childRemoved || id && (!record || !record.validityStatus || !canAccessApproval(selectCurrentAccount(current), record, current.accounts))) {
      current.tell('无权管理该儿童额度'); return;
    }
    const value = Number(quota);
    if (!Number.isFinite(value) || value < 0) { current.tell('请输入有效额度'); return; }
    if(childId==='child2')usePrototype.setState({otherChildCredits:{...current.otherChildCredits,remainingQuota:value,monthlyQuota:current.otherChildCredits.usedQuota+value}});else current.setCredits({remainingQuota:value,monthlyQuota:current.credits.usedQuota+value});
    usePrototype.setState({drawer:false});
    current.tell('额度已更新'); current.log('更新儿童额度');
  }

  return <div className="app-page">
    <AppHeader title="家庭积分管理" back="/notifications?tab=approvals"/>
    {!allowed ? <EmptyState text="当前账号无管理权限"/> : <div className="app-scroll family-page">
      <div className="balance-block"><p>家庭可用积分</p><strong>{s.credits.availableBalance}</strong></div>
      <button className="family-child" onClick={() => usePrototype.setState({drawer:true})}>
        <span className="child-avatar">宇</span><span><strong>{child?.nickname}</strong>
        <small>剩余额度：{credits.quotaType==='unlimited'?'不限量':credits.remainingQuota+' 积分'}</small></span><span>管理额度</span>
      </button>
    </div>}
    {allowed && s.drawer && <BottomSheet onClose={() => usePrototype.setState({drawer:false})}>
      <h2>{child?.nickname}的积分额度</h2><p>设置孩子可用于创作的积分</p>
      <label className="app-check"><input type="checkbox" checked={credits.quotaType==='unlimited'}
        onChange={e => { if(allowed){if(childId==='child2')usePrototype.setState({otherChildCredits:{...s.otherChildCredits,quotaType:e.target.checked?'unlimited':'custom'}});else s.setCredits({quotaType:e.target.checked?'unlimited':'custom'});} }}/>
        不限量</label>
      {credits.quotaType==='custom' && <label className="app-field">剩余额度<input type="number" min="0" value={quota} onChange={e=>setQuota(e.target.value)}/></label>}
      <button className="app-primary" onClick={save}>保存</button>
    </BottomSheet>}
  </div>;
}
