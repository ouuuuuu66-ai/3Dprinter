import { usePrototype } from '../../stores/usePrototype';
import { LoadError } from '../common';
import { ApprovalList } from './ApprovalList';
export function ApprovalPanel() {
  const s = usePrototype();
  return <div className="app-scroll message-scroll" data-testid="approval-panel">
    {s.faults.initial ? <LoadError retry={() => s.setFault('initial', false)}/> : <ApprovalList/>}
  </div>;
}
