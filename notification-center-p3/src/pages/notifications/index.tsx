import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePrototype, selectCurrentAccount } from '../../stores/usePrototype';
import { hasNotificationTabs, visibleApprovals } from '../../services/domain';
import { AppHeader } from '../../components/common';
import { NotificationTabs } from '../../components/notifications/NotificationTabs';
import { MessagePanel } from '../../components/notifications/MessagePanel';
import { ApprovalPanel } from '../../components/approvals/ApprovalPanel';

// The only notification page. Every account renders the same MessagePanel.
export default function NotificationPage() {
  const s = usePrototype();
  const [query, setQuery] = useSearchParams();
  const showTabs = hasNotificationTabs(selectCurrentAccount(s));
  const isApproval = showTabs && !s.messageTabRequested && query.get('tab') === 'approvals';
  const approvalCount = visibleApprovals(s.approvals, selectCurrentAccount(s), s.now, s.accounts)
    .filter(a => a.status === 'pending').length;

  useEffect(() => { s.sync(); }, [s.role]);
  useEffect(() => {
    // A scenario may switch account and route together; don't let a stale
    // notification effect replace the newly selected creation/mine route.
    if (window.location.hash.split('?')[0] !== '#/notifications') return;
    if (s.messageTabRequested || (!showTabs && query.get('tab') === 'approvals')) {
      setQuery({ tab: 'messages' }, { replace: true });
      usePrototype.setState({ messageTabRequested: false });
    }
  }, [s.messageTabRequested, showTabs, query, setQuery]);

  return <div className={'app-page reference-notifications filter-'+s.filter+' notification-style-'+s.notificationStyle} data-testid="notification-page">
    <AppHeader title="通知"/>
    {showTabs && <div className="notification-controls">
      <NotificationTabs active={isApproval ? 'approvals' : 'messages'} approvalCount={approvalCount}
        onChange={tab => setQuery({ tab })}/>
    </div>}
    {isApproval ? <ApprovalPanel/> : <MessagePanel/>}
  </div>;
}
