import type { Role } from '../types';
export interface Scenario {id:string;label:string;preset:string;route:string;role?:Role;partial?:boolean}
const scene=(id:string,label:string,preset:string,route='/notifications?tab=messages'):Scenario=>({id,label,preset,route});
export const scenarioGroups=[
 {title:'通知入口与账号',items:[
  scene('entry-unread','我的 · 有未读红点','ui5-6','/mine'),
  scene('entry-read','我的 · 无未读红点','ui3-7','/mine'),
  scene('entry-login','登录失效与登录后续进','ui3-0','/mine')]},
 {title:'消息列表与筛选',items:[
  scene('messages-common','通用消息列表 · 基础账户','ui5-0'),
  scene('messages-child','通用消息列表 · 儿童账户','list-0'),
  scene('messages-parent','家长消息与审批角标','ui3-8'),
  scene('messages-pagination','多条消息与分页加载','list-4'),
  scene('messages-creation','只看创作消息','ui5-2'),
  scene('messages-credits','只看积分消息','read-2'),
  scene('messages-filter','筛选菜单展开','ui2-3'),
  scene('messages-dates','今天、昨天及跨年日期','ui2-4'),
  scene('messages-history','近30天消息范围','list-5')]},
 {title:'已读与同步',items:[
  scene('read-single','单条已读与失败后同步','error-6'),
  scene('read-all','全部已读成功','ui2-1'),
  scene('read-failure','全部已读失败 · 保留红点','ui4-2')]},
 {title:'消息类型与关联跳转',items:[
  ...(['图片成功通知','图片失败通知','3D模型成功通知','3D模型失败通知','积分退回成功通知','积分退回异常通知','家庭充值提醒通知'].map((label,i)=>scene('message-type-'+i,label,'type-'+i)))]},
 {title:'家长审批',items:[
  scene('approvals-pending','两条待处理申请','ui3-6','/notifications?tab=approvals'),
  scene('approvals-mixed','待处理与已处理记录','ui5-1','/notifications?tab=approvals'),
  scene('approvals-many','多条申请与历史记录','ui4-0','/notifications?tab=approvals'),
  scene('approvals-processed','全部已处理 · 角标归零','approval-1','/notifications?tab=approvals'),
  scene('approvals-invalid','儿童移出家庭 · 申请失效','approval-4','/notifications?tab=approvals'),
  scene('approvals-unlimited','儿童额度已设为不限量','approval-5','/notifications?tab=approvals'),
  scene('approvals-expired','已处理记录超过30天','approval-6','/notifications?tab=approvals')]},
 {title:'创作空间与会话',items:[
  scene('creation-space','创作空间 · 自由创作入口','space-0','/creation/space'),
  scene('creation-editor','自由创作输入与涂鸦','ui3-1','/creation'),
  scene('creation-results','会话结果 · 任务ID定位','ui5-4','/creation/chat?taskId=generation-ui5-image'),
  scene('creation-image','2D图片生成中 · 20积分','ui4-5','/creation/chat'),
  scene('creation-model','3D模型生成中 · 40积分','ui4-6','/creation/chat')]},
 {title:'APP内即时横幅',items:[
  ...([[0,'模型库 · 横幅展示、点击与收起'],[1,'模型库 · 多消息排队'],[5,'模型库 · 切页保持剩余时间'],[6,'模型库 · 切后台清空队列'],[7,'模型库 · 已读移除横幅']].map(([i,label])=>scene('banner-case-'+i,String(label),'banner-'+i,'/home'))),
  scene('banner-creation-block','创作结果 · 会话页仅记通知','policy-0','/creation/chat'),
  scene('banner-notifications-block','通知页 · 不入横幅队列','policy-1'),
  scene('banner-refund-current','积分明细 · 已展示同笔退回','policy-2','/wallet/transactions?transactionId=refund-current'),
  scene('banner-refund-other','积分明细 · 其他退回可弹横幅','policy-3','/wallet/transactions?transactionId=refund-current'),
  scene('banner-approval-notifications','通知页 · 新申请同步列表及角标','policy-4','/notifications?tab=approvals'),
  scene('banner-approval-library','模型库 · 新申请进入统一队列','policy-5','/home')]},
 {title:'异常与空状态',items:[
  ...(['暂无消息','暂无创作消息','暂无积分消息','暂无审批申请','首次加载失败','分页加载失败'].map((label,i)=>scene('empty-error-'+i,label,'error-'+i,i===3?'/notifications?tab=approvals':'/notifications?tab=messages'))),
  scene('navigation-failed','消息跳转失败 · 保留未读','error-8'),
  scene('result-failed','结果读取失败与重试','locate-0','/creation/chat?taskId=generation-ui5-image'),
  scene('result-deleted','通知关联结果已删除','locate-1','/creation/chat?taskId=generation-ui5-image')]},
 {title:'积分不足联动',items:[
  ...(['家庭积分不足','儿童创作额度不足','余额与儿童额度同时不足','提醒家长','申请创作额度','提醒或申请发送失败','重复提醒','家长接收充值提醒','家长接收额度申请','儿童重新发起创作'].map((label,i)=>({label,i})).filter(({i})=>i!==3&&i!==4).map(({label,i})=>scene('credit-case-'+i,label,'credits-'+i,i===8?'/notifications?tab=approvals':i===7?'/notifications?tab=messages':'/creation')))]}
];
export const findScene=(id:string)=>scenarioGroups.flatMap(g=>g.items).find(s=>s.id===id);
