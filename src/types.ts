export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'blocked';
export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskCategory = 'planning' | 'dev' | 'design' | 'meeting' | 'admin' | 'sales' | 'other';
export type MemberWorkStatus = 'active' | 'focus' | 'meeting' | 'away' | 'off';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface DailyTask {
  id: string;
  title: string;
  description?: string;
  assigneeId: string;
  date: string; // YYYY-MM-DD
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  estimatedHours?: number;
  dueTime?: string; // HH:mm
  subtasks: SubTask[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  avatarBg: string;
  status: MemberWorkStatus;
  statusMessage?: string;
  email?: string;
}

export interface ActivityLog {
  id: string;
  memberId: string;
  memberName: string;
  taskId?: string;
  taskTitle?: string;
  action: 'created' | 'status_change' | 'subtask_toggle' | 'completed' | 'blocked' | 'deleted';
  details: string;
  timestamp: string;
}

export interface CategoryInfo {
  id: TaskCategory;
  name: string;
  badgeBg: string;
  badgeText: string;
}

export const CATEGORIES: Record<TaskCategory, { name: string; color: string; bg: string }> = {
  planning: { name: '기획/보고', color: 'text-indigo-700 dark:text-indigo-300', bg: 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-800' },
  dev: { name: '개발/기술', color: 'text-blue-700 dark:text-blue-300', bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800' },
  design: { name: '디자인/콘텐츠', color: 'text-pink-700 dark:text-pink-300', bg: 'bg-pink-50 border-pink-200 dark:bg-pink-950/40 dark:border-pink-800' },
  meeting: { name: '고객/미팅', color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800' },
  admin: { name: '운영/행정', color: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800' },
  sales: { name: '영업/마케팅', color: 'text-purple-700 dark:text-purple-300', bg: 'bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:border-purple-800' },
  other: { name: '기타/협력', color: 'text-slate-700 dark:text-slate-300', bg: 'bg-slate-50 border-slate-200 dark:bg-slate-900/40 dark:border-slate-800' },
};

export const PRIORITIES: Record<TaskPriority, { name: string; badge: string; dot: string }> = {
  urgent: { name: '긴급', badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900', dot: 'bg-rose-500' },
  high: { name: '높음', badge: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-900', dot: 'bg-orange-500' },
  medium: { name: '보통', badge: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-900', dot: 'bg-sky-500' },
  low: { name: '낮음', badge: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800', dot: 'bg-slate-400' },
};

export const STATUS_LABELS: Record<TaskStatus, { name: string; iconBg: string; text: string; ringColor: string }> = {
  todo: { name: '대기', iconBg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', ringColor: 'border-slate-300 dark:border-slate-700' },
  in_progress: { name: '진행중', iconBg: 'bg-blue-50 dark:bg-blue-950/50', text: 'text-blue-600 dark:text-blue-400', ringColor: 'border-blue-400 dark:border-blue-600' },
  done: { name: '완료', iconBg: 'bg-emerald-50 dark:bg-emerald-950/50', text: 'text-emerald-600 dark:text-emerald-400', ringColor: 'border-emerald-500' },
  blocked: { name: '보류/이슈', iconBg: 'bg-amber-50 dark:bg-amber-950/50', text: 'text-amber-600 dark:text-amber-400', ringColor: 'border-amber-400' },
};

export const MEMBER_STATUS_LABELS: Record<MemberWorkStatus, { name: string; badge: string; dot: string }> = {
  active: { name: '업무중', badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500 animate-pulse' },
  focus: { name: '집중근무', badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800', dot: 'bg-purple-500' },
  meeting: { name: '회의중', badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800', dot: 'bg-blue-500' },
  away: { name: '자리비움', badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800', dot: 'bg-amber-500' },
  off: { name: '퇴근', badge: 'bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800', dot: 'bg-slate-400' },
};
