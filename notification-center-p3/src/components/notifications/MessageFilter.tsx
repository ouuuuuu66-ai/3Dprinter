import { usePrototype } from '../../stores/usePrototype';
import { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import type { Category } from '../../types';
const labels:Record<Category,string> = { all: '全部', creation: '创作', credits: '积分' };
export function MessageFilter({ value, onChange }: {value:Category;onChange:(value:Category)=>void}) {
  const [open, setOpen] = useState(usePrototype.getState().scenario==='ui2-3');
  return <div className="filter-wrap">
    <button aria-label={'消息筛选：' + labels[value]} aria-expanded={open} onClick={() => setOpen(!open)}>
      {labels[value]}<ChevronDown style={{transform:open?'rotate(180deg)':undefined}}/>
    </button>
    {open && <div className="filter-menu">{(['all','creation','credits'] as const).map(category =>
      <button className={value===category?'selected':''} key={category} onClick={() => { onChange(category); setOpen(false); }}>
        {labels[category]}{value === category && <Check/>}
      </button>)}</div>}
  </div>;
}
