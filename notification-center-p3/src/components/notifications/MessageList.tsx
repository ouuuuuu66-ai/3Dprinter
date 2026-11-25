import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { usePrototype } from '../../stores/usePrototype';
import { visibleMessages } from '../../services/domain';
import { rules } from '../../config/rules';
import { EmptyState, LoadError } from '../common';
import { MessageCard } from './MessageCard';
export function MessageList() {
  const s = usePrototype();
  const [limit, setLimit] = useState(rules.pageSize);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const messages = visibleMessages(s.notifications, s.role, s.now, s.filter);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const load = () => {
    if (loading || s.faults.pagination) return;
    setLoading(true);
    timer.current = setTimeout(() => { setLimit(n => n + rules.pageSize); setLoading(false); }, 350);
  };
  const isToday = (time:number) => new Date(time).toDateString() === new Date(s.now).toDateString();
  return <div className="app-scroll message-scroll" onScroll={e => {
    const el = e.currentTarget;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 100 && limit < messages.length) load();
  }}>
    {s.faults.initial ? <LoadError retry={() => s.setFault('initial', false)}/>
      : messages.length === 0 ? <EmptyState text={s.filter === 'creation' ? '还没有创作消息' : s.filter === 'credits' ? '还没有积分消息' : '还没有消息'}/>
      : <>{messages.slice(0, limit).map((n, i, items) => <div key={n.notificationId}>
        {(i === 0 || isToday(n.createdAt) !== isToday(items[i-1].createdAt)) &&
          <h3 className="time-group">{isToday(n.createdAt) ? '今天' : '更早'}</h3>}
        <MessageCard message={n}/>
      </div>)}
      {limit < messages.length ? <button className="load-more" onClick={() => s.faults.pagination ? s.setFault('pagination', false) : load()}>
        {s.faults.pagination ? '加载失败，请重试' : loading ? '加载中…' : '加载更多消息'}{!loading && <ChevronDown/>}
      </button> : <p className="history-note">消息仅展示近30天的记录</p>}</>}
  </div>;
}
