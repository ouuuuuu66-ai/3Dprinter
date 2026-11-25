export function formatMessageTime(createdAt:number,now:number):string {
  const date=new Date(createdAt),current=new Date(now);
  const day=(d:Date)=>`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  if(day(date)===day(current))return `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
  const yesterday=new Date(now);yesterday.setDate(yesterday.getDate()-1);
  if(day(date)===day(yesterday))return '昨天';
  return `${date.getFullYear()!==current.getFullYear()?date.getFullYear()+'年':''}${date.getMonth()+1}月${date.getDate()}日`;
}
