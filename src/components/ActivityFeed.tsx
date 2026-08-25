import React from 'react';
import { Activity, X, CheckCircle2, Clock, PlusCircle, AlertCircle, Trash2 } from 'lucide-react';
import { ActivityLog, TeamMember } from '../types';
import { getRelativeTimeString } from '../utils/dateUtils';

interface ActivityFeedProps {
  isOpen: boolean;
  onClose: () => void;
  activities: ActivityLog[];
  members: TeamMember[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  isOpen,
  onClose,
  activities,
  members,
}) => {
  if (!isOpen) return null;

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'blocked':
        return <AlertCircle className="w-4 h-4 text-amber-500" />;
      case 'created':
        return <PlusCircle className="w-4 h-4 text-blue-500" />;
      case 'deleted':
        return <Trash2 className="w-4 h-4 text-rose-500" />;
      default:
        return <Clock className="w-4 h-4 text-purple-500" />;
    }
  };

  return (
    <div
      className="fixed inset-y-0 right-0 z-40 w-full sm:w-88 bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col animate-in slide-in-from-right duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              실시간 팀 활동 피드
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              최근 팀원들의 체크 및 상태 변경 이력
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Activity Timeline */}
      <div className="p-5 overflow-y-auto flex-1 space-y-4">
        {activities.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-400">
            아직 기록된 팀 활동이 없습니다.
          </div>
        ) : (
          activities.map((act) => {
            const member = members.find((m) => m.id === act.memberId);
            return (
              <div key={act.id} className="flex items-start gap-3 text-xs group">
                <div className={`w-7 h-7 rounded-lg bg-gradient-to-tr ${member?.avatarBg || 'from-slate-500 to-slate-700'} text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5 shadow-xs`}>
                  {act.memberName ? act.memberName.slice(0, 2) : '팀'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {act.memberName}
                    </span>
                    <span className="text-[10px] text-slate-400 flex-shrink-0">
                      {getRelativeTimeString(act.timestamp)}
                    </span>
                  </div>

                  {act.taskTitle && (
                    <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 truncate mt-0.5">
                      {act.taskTitle}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 mt-1 text-slate-600 dark:text-slate-300">
                    <span className="flex-shrink-0">{getActionIcon(act.action)}</span>
                    <span className="break-words">{act.details}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-center text-[11px] text-slate-400 bg-slate-50 dark:bg-slate-850">
        💡 실시간 변경사항은 대시보드에 즉시 반영됩니다.
      </div>
    </div>
  );
};
