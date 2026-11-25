export function NotificationTabs({ active, approvalCount, onChange }: {
  active: 'messages'|'approvals'; approvalCount: number; onChange: (tab:'messages'|'approvals') => void;
}) {
  return <div className="notification-tabs" role="tablist" aria-label="通知分类">
    <button role="tab" aria-selected={active === 'messages'} className={active === 'messages' ? 'active' : ''}
      onClick={() => onChange('messages')}>消息</button>
    <button role="tab" aria-selected={active === 'approvals'} className={active === 'approvals' ? 'active' : ''}
      onClick={() => onChange('approvals')}>审批{approvalCount > 0 && <b>{approvalCount}</b>}</button>
  </div>;
}
