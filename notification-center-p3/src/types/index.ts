export type Role = 'basic' | 'child' | 'parent';
export type Category = 'all' | 'creation' | 'credits';
export type MessageType = 'image_ok' | 'image_fail' | 'model_ok' | 'model_fail' | 'refund_ok' | 'refund_fail' | 'recharge';
export interface Account { accountId: Role|'child2'; nickname: string; role: Role; familyId: string; permissions: string[]; loginStatus: boolean; identityStatus: 'verified'|'unverified' }
export interface Notification { refundAmount?:20|40; notificationId: string; recipientAccountId: Role; category: Exclude<Category,'all'>; messageType: MessageType; title: string; summary: string; createdAt: number; readStatus: boolean; taskId?: string; transactionId?: string; targetRoute: string; targetParams: Record<string,string>; deduplicationKey: string }
export interface Approval { approvalId: string; recipientAccountId: Role; childAccountId: Role|'child2'; familyId: string; childName: string; createdAt: number; status: 'pending'|'processed'; processedAt?: number; validityStatus: boolean }
export interface BannerItem { messageId: string; sourceType: 'notification'|'approval'; recipientAccountId: Role; queueStatus: 'queued'|'displaying'; displayedAt?: number; remainingTime: number }
export interface FamilyCredits { familyId: string; availableBalance: number; childAccountId: Role|'child2'; quotaType: 'custom'|'unlimited'; monthlyQuota: number; usedQuota: number; remainingQuota: number }
export interface PendingReadOperation { operationId: string; accountId: Role; notificationId: string; operationStatus: 'pending' }
export type Fault = 'initial'|'pagination'|'singleRead'|'batchRead'|'navigation'|'login'|'deleted'|'familyDeleted'|'childRemoved'|'send'|'locate';
export interface Log { id: string; time: number; text: string }
