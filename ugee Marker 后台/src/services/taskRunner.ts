import { usePrototype } from "../stores/usePrototype";
// 应用级时钟：页面卸载不影响任务，刷新后按持久化时间戳补算。
let timer: ReturnType<typeof setInterval> | undefined;
export function startTaskRunner() {
  if (timer) return;
  usePrototype.getState().tick();
  timer = setInterval(() => usePrototype.getState().tick(), 300);
}
