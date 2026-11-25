import { CheckCheck } from 'lucide-react';
import { usePrototype } from '../../stores/usePrototype';
import { visibleMessages } from '../../services/domain';
import { MessageFilter } from './MessageFilter';
import { MessageList } from './MessageList';
export function MessagePanel() {
  const s = usePrototype();
  const unread = visibleMessages(s.notifications, s.role, s.now).filter(n => !n.readStatus);
  return <div className="message-panel" data-testid="message-panel">
    <div className="notification-controls"><div className="filter-bar">
      <MessageFilter key={s.role + s.scenario} value={s.filter} onChange={filter => usePrototype.setState({ filter })}/>
      {s.filter === 'all' && unread.length > 0 && <button disabled={s.busy} className="mark-all"
        onClick={() => void s.read(unread.map(n => n.notificationId), true)}>
        <CheckCheck/>{s.busy ? '正在标记…' : '全部已读'}
      </button>}
    </div></div>
    <MessageList key={`${s.role}:${s.filter}:${s.scenario}`}/>
  </div>;
}
