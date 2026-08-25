import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  MoreVertical,
  Edit2,
  Trash2,
  Plus,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Square,
  User,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  DailyTask,
  TeamMember,
  TaskStatus,
  TaskPriority,
  STATUS_LABELS,
  PRIORITIES,
  CATEGORIES,
} from '../types';

interface TaskCardProps {
  task: DailyTask;
  members: TeamMember[];
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onSubtaskToggle: (taskId: string, subtaskId: string, completed: boolean) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onEditTask: (task: DailyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onAiBreakdown: (task: DailyTask) => void;
  isAiLoading?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  members,
  onStatusChange,
  onSubtaskToggle,
  onAddSubtask,
  onEditTask,
  onDeleteTask,
  onAiBreakdown,
  isAiLoading,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const assignee = members.find((m) => m.id === task.assigneeId);
  const isDone = task.status === 'done';
  const isBlocked = task.status === 'blocked';
  const isInProgress = task.status === 'in_progress';

  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((st) => st.completed).length;
  const subtaskProgress = subtasks.length > 0 ? Math.round((completedSubtasks / subtasks.length) * 100) : 0;

  const categoryCfg = CATEGORIES[task.category] || CATEGORIES.other;
  const priorityCfg = PRIORITIES[task.priority] || PRIORITIES.medium;
  const statusCfg = STATUS_LABELS[task.status] || STATUS_LABELS.todo;

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextStatus: TaskStatus = isDone ? 'in_progress' : 'done';
    onStatusChange(task.id, nextStatus);

    if (!isDone) {
      // Trigger festive confetti
      try {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.7 },
          colors: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#6366f1'],
        });
      } catch {
        // Fallback
      }
    }
  };

  const handleSubtaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    onAddSubtask(task.id, newSubtaskTitle.trim());
    setNewSubtaskTitle('');
    setIsAddingSubtask(false);
  };

  return (
    <div
      id={`task-card-${task.id}`}
      className={`group rounded-xl border transition-all duration-150 bg-white dark:bg-slate-900 ${
        isDone
          ? 'border-emerald-200 dark:border-emerald-950/60 bg-emerald-50/20 dark:bg-emerald-950/10'
          : isBlocked
          ? 'border-amber-300 dark:border-amber-900/60 bg-amber-50/20 dark:bg-amber-950/10 shadow-2xs'
          : isInProgress
          ? 'border-indigo-300 dark:border-indigo-800 shadow-2xs ring-1 ring-indigo-500/10'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
      }`}
    >
      <div className="p-3 sm:p-3.5">
        <div className="flex items-start gap-2.5">
          {/* Main Quick-Complete Checkbox */}
          <button
            id={`btn-toggle-task-${task.id}`}
            onClick={handleCheckboxClick}
            className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center transition-all flex-shrink-0 cursor-pointer ${
              isDone
                ? 'bg-emerald-500 text-white shadow-2xs'
                : 'border border-slate-300 dark:border-slate-600 hover:border-indigo-500 text-transparent hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-slate-800'
            }`}
            title={isDone ? '완료 취소' : '업무 완료 처리'}
          >
            <CheckCircle2 className={`w-3.5 h-3.5 ${isDone ? 'stroke-[2.5]' : ''}`} />
          </button>

          {/* Task Core Content */}
          <div className="flex-1 min-w-0">
            {/* Badges & Meta Header */}
            <div className="flex flex-wrap items-center gap-1 mb-1">
              {/* Category */}
              <span className={`px-1.5 py-0.2 text-[10px] font-bold uppercase rounded border ${categoryCfg.bg} ${categoryCfg.color}`}>
                {categoryCfg.name}
              </span>

              {/* Priority */}
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 text-[10px] font-bold rounded border ${priorityCfg.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${priorityCfg.dot}`}></span>
                {priorityCfg.name}
              </span>

              {/* Status Switcher Button */}
              <select
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                className={`text-[10px] font-bold rounded px-1.5 py-0.2 border cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${
                  task.status === 'done'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                    : task.status === 'in_progress'
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800'
                    : task.status === 'blocked'
                    ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                    : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                }`}
              >
                <option value="todo">대기</option>
                <option value="in_progress">진행중</option>
                <option value="done">완료</option>
                <option value="blocked">보류/이슈</option>
              </select>

              {/* Due Time */}
              {task.dueTime && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[10px] font-medium font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  <Clock className="w-2.5 h-2.5 text-slate-400" />
                  {task.dueTime}
                </span>
              )}

              {/* Estimated Hours */}
              {task.estimatedHours && (
                <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
                  {task.estimatedHours}h
                </span>
              )}
            </div>

            {/* Task Title */}
            <h3
              onClick={() => setIsExpanded(!isExpanded)}
              className={`text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                isDone
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400'
              }`}
            >
              {task.title}
            </h3>

            {/* Task Description */}
            {task.description && (
              <p className={`mt-0.5 text-[11px] line-clamp-2 ${isDone ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'}`}>
                {task.description}
              </p>
            )}

            {/* Notes / Blocked Notice */}
            {task.notes && (
              <div className={`mt-1.5 p-1.5 rounded-md text-[11px] font-medium flex items-start gap-1 ${
                isBlocked
                  ? 'bg-amber-100/70 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                  : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700'
              }`}>
                {isBlocked ? <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5 text-amber-600" /> : <span className="text-slate-400">💡</span>}
                <span>{task.notes}</span>
              </div>
            )}

            {/* Subtasks Progress Bar & Toggle */}
            {subtasks.length > 0 && (
              <div className="mt-2">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="w-full flex items-center justify-between py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <CheckSquare className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                    <span>
                      체크리스트 ({completedSubtasks}/{subtasks.length})
                    </span>
                    <span className="text-[10px] font-normal text-slate-400">
                      {subtaskProgress}%
                    </span>
                  </div>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {/* Mini progress line */}
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1 mt-0.5 overflow-hidden">
                  <div
                    className="bg-indigo-600 h-1 rounded-full transition-all duration-300"
                    style={{ width: `${subtaskProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Expanded Subtasks Checklist Items */}
            {isExpanded && (
              <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 animate-in fade-in duration-100">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    onClick={() => onSubtaskToggle(task.id, st.id, !st.completed)}
                    className="flex items-center gap-2 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-800/80 cursor-pointer transition-colors group/item"
                  >
                    <button
                      type="button"
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center transition-colors ${
                        st.completed
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-300 dark:border-slate-600 text-transparent group-hover/item:border-indigo-500'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                    </button>
                    <span
                      className={`text-xs font-medium flex-1 ${
                        st.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {st.title}
                    </span>
                  </div>
                ))}

                {/* Inline Add Subtask Form */}
                {isAddingSubtask ? (
                  <form onSubmit={handleSubtaskSubmit} className="mt-1.5 flex items-center gap-1">
                    <input
                      type="text"
                      value={newSubtaskTitle}
                      onChange={(e) => setNewSubtaskTitle(e.target.value)}
                      placeholder="체크리스트 세부 항목..."
                      autoFocus
                      className="flex-1 text-xs px-2 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-2 py-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded transition-colors"
                    >
                      추가
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingSubtask(false)}
                      className="px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                    >
                      취소
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2 pt-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setIsAddingSubtask(true)}
                      className="inline-flex items-center gap-0.5 font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 py-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      <span>항목 직접 추가</span>
                    </button>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <button
                      type="button"
                      onClick={() => onAiBreakdown(task)}
                      disabled={isAiLoading}
                      className="inline-flex items-center gap-0.5 font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700 py-0.5"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>AI 자동 세부 생성</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Menu & Assignee */}
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            {/* Assignee Avatar Chip */}
            {assignee ? (
              <div
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                title={`${assignee.name} (${assignee.role})`}
              >
                <div className={`w-4 h-4 rounded-full bg-gradient-to-tr ${assignee.avatarBg} text-white flex items-center justify-center text-[9px] font-bold`}>
                  {assignee.name.slice(0, 1)}
                </div>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 hidden sm:inline">
                  {assignee.name}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 text-[10px]">
                <User className="w-3 h-3" />
                <span>미지정</span>
              </div>
            )}

            {/* Context Action Menu */}
            <div className="relative">
              <button
                id={`btn-task-menu-${task.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                title="더보기"
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>

              {showMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-5 z-30 w-32 bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 p-1 space-y-0.5 animate-in fade-in zoom-in-95 duration-100"
                >
                  <button
                    onClick={() => {
                      onEditTask(task);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                  >
                    <Edit2 className="w-3 h-3 text-slate-500" />
                    <span>상세 수정</span>
                  </button>
                  <button
                    onClick={() => {
                      onAiBreakdown(task);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors text-left"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>AI 분해</span>
                  </button>
                  <button
                    onClick={() => {
                      onDeleteTask(task.id);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors text-left"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>삭제</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
