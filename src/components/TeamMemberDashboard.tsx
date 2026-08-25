import React, { useState } from 'react';
import {
  Users,
  ChevronDown,
  Plus,
  Flame,
  CheckCircle2,
  Clock,
  Briefcase,
  UserCheck,
  Zap,
} from 'lucide-react';
import { TeamMember, DailyTask, MemberWorkStatus, MEMBER_STATUS_LABELS } from '../types';

interface TeamMemberDashboardProps {
  members: TeamMember[];
  tasks: DailyTask[];
  selectedAssigneeId: string | null;
  onSelectAssignee: (memberId: string | null) => void;
  onQuickAddTaskForMember: (memberId: string) => void;
  onUpdateMemberStatus: (memberId: string, status: MemberWorkStatus, statusMessage?: string) => void;
}

export const TeamMemberDashboard: React.FC<TeamMemberDashboardProps> = ({
  members,
  tasks,
  selectedAssigneeId,
  onSelectAssignee,
  onQuickAddTaskForMember,
  onUpdateMemberStatus,
}) => {
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [customMsg, setCustomMsg] = useState('');

  const statusOptions: MemberWorkStatus[] = ['active', 'focus', 'meeting', 'away', 'off'];

  return (
    <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-2xs transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Users className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 leading-none">
              팀원별 실시간 현황
              <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                ({members.length}명)
              </span>
            </h2>
          </div>
        </div>

        {/* Clear Filter / All Members Button */}
        {selectedAssigneeId && (
          <button
            id="btn-clear-member-filter"
            onClick={() => onSelectAssignee(null)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors self-start sm:self-auto"
          >
            <UserCheck className="w-3 h-3" />
            <span>전체 팀원 보기</span>
          </button>
        )}
      </div>

      {/* Team Member Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2.5 pt-3">
        {members.map((member) => {
          const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
          const doneTasks = memberTasks.filter((t) => t.status === 'done');
          const inProgressTasks = memberTasks.filter((t) => t.status === 'in_progress');
          const blockedTasks = memberTasks.filter((t) => t.status === 'blocked');
          const totalTasks = memberTasks.length;
          const completionRate = totalTasks > 0 ? Math.round((doneTasks.length / totalTasks) * 100) : 0;
          const isSelected = selectedAssigneeId === member.id;

          // Find current active task
          const currentActiveTask = inProgressTasks[0] || blockedTasks[0] || memberTasks.find((t) => t.status === 'todo');

          const statusCfg = MEMBER_STATUS_LABELS[member.status] || MEMBER_STATUS_LABELS.active;

          return (
            <div
              key={member.id}
              className={`group relative rounded-xl p-3 border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-500 dark:border-indigo-600 shadow-xs ring-1 ring-indigo-500/20'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                {/* Header: Avatar, Name, Role, Status menu */}
                <div className="flex items-start justify-between gap-1.5">
                  <div
                    onClick={() => onSelectAssignee(isSelected ? null : member.id)}
                    className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                  >
                    <div className={`relative w-8 h-8 rounded-full bg-gradient-to-tr ${member.avatarBg} text-white flex items-center justify-center font-bold text-xs shadow-2xs flex-shrink-0`}>
                      {member.name.slice(0, 2)}
                      <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 ${statusCfg.dot}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {member.name}
                        </span>
                        {completionRate === 100 && totalTasks > 0 && (
                          <span title="오늘 업무 100% 완수!">
                            <Flame className="w-3 h-3 text-amber-500 animate-bounce" />
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {member.role}
                      </p>
                    </div>
                  </div>

                  {/* Status Dropdown Trigger */}
                  <div className="relative">
                    <button
                      id={`btn-status-dropdown-${member.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingMemberId(editingMemberId === member.id ? null : member.id);
                        setCustomMsg(member.statusMessage || '');
                      }}
                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${statusCfg.badge} hover:opacity-80`}
                      title="근무 상태 변경"
                    >
                      <span>{statusCfg.name}</span>
                      <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                    </button>

                    {/* Status Popper */}
                    {editingMemberId === member.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-0 top-6 z-40 w-52 bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 p-2 space-y-1.5 animate-in fade-in zoom-in-95 duration-100"
                      >
                        <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 px-1">
                          근무 상태 선택
                        </div>
                        <div className="grid grid-cols-1 gap-0.5">
                          {statusOptions.map((st) => {
                            const optCfg = MEMBER_STATUS_LABELS[st];
                            return (
                              <button
                                key={st}
                                onClick={() => {
                                  onUpdateMemberStatus(member.id, st, customMsg || member.statusMessage);
                                  setEditingMemberId(null);
                                }}
                                className={`flex items-center justify-between px-2 py-1 rounded text-xs font-medium text-left transition-colors ${
                                  member.status === st
                                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold'
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                <span className="flex items-center gap-1.5 text-[11px]">
                                  <span className={`w-1.5 h-1.5 rounded-full ${optCfg.dot}`}></span>
                                  {optCfg.name}
                                </span>
                                {member.status === st && <CheckCircle2 className="w-3 h-3 text-indigo-600" />}
                              </button>
                            );
                          })}
                        </div>

                        {/* Status Message input */}
                        <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                          <label className="text-[10px] text-slate-500 font-medium block mb-1">
                            상태 메모
                          </label>
                          <input
                            type="text"
                            value={customMsg}
                            onChange={(e) => setCustomMsg(e.target.value)}
                            placeholder="예: 회의 중, 집중 코딩..."
                            className="w-full text-xs px-2 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                          />
                          <button
                            onClick={() => {
                              onUpdateMemberStatus(member.id, member.status, customMsg);
                              setEditingMemberId(null);
                            }}
                            className="mt-1.5 w-full py-1 text-center text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded transition-colors"
                          >
                            저장
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Message Text */}
                {member.statusMessage && (
                  <p className="mt-1.5 text-[10px] text-slate-600 dark:text-slate-300 italic bg-white/70 dark:bg-slate-800/60 px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-700 truncate">
                    💬 {member.statusMessage}
                  </p>
                )}

                {/* Progress Bar & Rate */}
                <div
                  onClick={() => onSelectAssignee(isSelected ? null : member.id)}
                  className="mt-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[11px] mb-0.5">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      진행률
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {completionRate}%{' '}
                      <span className="text-[10px] font-normal text-slate-500">
                        ({doneTasks.length}/{totalTasks})
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        completionRate === 100
                          ? 'bg-emerald-500'
                          : completionRate > 50
                          ? 'bg-indigo-600'
                          : 'bg-indigo-400'
                      }`}
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>
                </div>

                {/* Current Active Task Preview */}
                <div
                  onClick={() => onSelectAssignee(isSelected ? null : member.id)}
                  className="mt-2 p-1.5 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-750 text-[11px] cursor-pointer min-h-[44px] flex flex-col justify-center"
                >
                  {currentActiveTask ? (
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter">
                        <Clock className="w-2.5 h-2.5 flex-shrink-0" />
                        <span>
                          {currentActiveTask.status === 'in_progress'
                            ? '진행 중'
                            : currentActiveTask.status === 'blocked'
                            ? '이슈/보류'
                            : '다음 예정'}
                        </span>
                      </div>
                      <p className="font-medium text-slate-800 dark:text-slate-200 truncate" title={currentActiveTask.title}>
                        {currentActiveTask.title}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-400 text-center py-0.5">
                      등록된 업무 없음
                    </p>
                  )}
                </div>
              </div>

              {/* Card Footer: Quick Action & Task summary chips */}
              <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-750 flex items-center justify-between">
                <div className="flex items-center gap-1 text-[10px]">
                  {inProgressTasks.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold">
                      진행 {inProgressTasks.length}
                    </span>
                  )}
                  {blockedTasks.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 font-bold">
                      이슈 {blockedTasks.length}
                    </span>
                  )}
                </div>

                <button
                  id={`btn-add-task-for-${member.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickAddTaskForMember(member.id);
                  }}
                  className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 px-1.5 py-0.5 rounded transition-colors"
                  title="이 팀원에게 업무 추가"
                >
                  <Plus className="w-3 h-3" />
                  <span>업무 추가</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
