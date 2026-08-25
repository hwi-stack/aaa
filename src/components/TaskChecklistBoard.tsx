import React, { useState } from 'react';
import {
  ListTodo,
  Columns3,
  Search,
  Filter,
  Plus,
  Sparkles,
  SlidersHorizontal,
  X,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FolderKanban,
  CheckCheck,
  Table as TableIcon,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Edit2,
  Trash2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  DailyTask,
  TeamMember,
  TaskStatus,
  TaskPriority,
  TaskCategory,
  CATEGORIES,
  PRIORITIES,
  STATUS_LABELS,
} from '../types';
import { TaskCard } from './TaskCard';

interface TaskChecklistBoardProps {
  tasks: DailyTask[];
  members: TeamMember[];
  selectedDate: string;
  activeStatusFilter: TaskStatus | 'all';
  onSelectStatusFilter: (status: TaskStatus | 'all') => void;
  selectedAssigneeId: string | null;
  onSelectAssignee: (memberId: string | null) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onSubtaskToggle: (taskId: string, subtaskId: string, completed: boolean) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onQuickCreateTask: (taskData: Partial<DailyTask>) => void;
  onOpenNewTaskModal: () => void;
  onEditTask: (task: DailyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onAiBreakdown: (task: DailyTask) => void;
  isAiLoading?: boolean;
}

export const TaskChecklistBoard: React.FC<TaskChecklistBoardProps> = ({
  tasks,
  members,
  selectedDate,
  activeStatusFilter,
  onSelectStatusFilter,
  selectedAssigneeId,
  onSelectAssignee,
  onStatusChange,
  onSubtaskToggle,
  onAddSubtask,
  onQuickCreateTask,
  onOpenNewTaskModal,
  onEditTask,
  onDeleteTask,
  onAiBreakdown,
  isAiLoading,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'list' | 'kanban'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<TaskPriority | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | 'all'>('all');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // Quick inline add state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickAssignee, setQuickAssignee] = useState(members[0]?.id || '');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('medium');
  const [quickCategory, setQuickCategory] = useState<TaskCategory>('dev');

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (activeStatusFilter !== 'all' && task.status !== activeStatusFilter) return false;
    if (selectedAssigneeId && task.assigneeId !== selectedAssigneeId) return false;
    if (selectedPriority !== 'all' && task.priority !== selectedPriority) return false;
    if (selectedCategory !== 'all' && task.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = (task.description || '').toLowerCase().includes(q);
      const matchAssignee = members.find((m) => m.id === task.assigneeId)?.name.toLowerCase().includes(q);
      const matchNotes = (task.notes || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchAssignee && !matchNotes) return false;
    }
    return true;
  });

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    onQuickCreateTask({
      title: quickTitle.trim(),
      assigneeId: quickAssignee || members[0]?.id || 'm-1',
      priority: quickPriority,
      category: quickCategory,
      date: selectedDate,
      status: 'todo',
      subtasks: [],
    });

    setQuickTitle('');
  };

  const clearAllFilters = () => {
    onSelectStatusFilter('all');
    onSelectAssignee(null);
    setSelectedPriority('all');
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const hasActiveFilters =
    activeStatusFilter !== 'all' ||
    selectedAssigneeId !== null ||
    selectedPriority !== 'all' ||
    selectedCategory !== 'all' ||
    searchQuery.trim() !== '';

  const kanbanColumns: { status: TaskStatus; title: string; icon: React.ReactNode; color: string }[] = [
    { status: 'todo', title: '대기 (To Do)', icon: <ListTodo className="w-3.5 h-3.5" />, color: 'border-slate-300 dark:border-slate-700' },
    { status: 'in_progress', title: '진행중 (In Progress)', icon: <Clock className="w-3.5 h-3.5 text-indigo-500" />, color: 'border-indigo-300 dark:border-indigo-800' },
    { status: 'done', title: '완료 (Done)', icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />, color: 'border-emerald-300 dark:border-emerald-800' },
    { status: 'blocked', title: '보류/이슈 (Blocked)', icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />, color: 'border-amber-300 dark:border-amber-800' },
  ];

  return (
    <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 shadow-2xs transition-colors space-y-3">
      {/* Header Controls: Search, View Mode, Filter Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 leading-none">
            일일 업무 체크리스트
            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {filteredTasks.length}건
            </span>
          </h2>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
            실시간 체크 및 서브태스크 관리를 통해 팀 진행 상황을 즉시 공유합니다.
          </p>
        </div>

        {/* Search Bar & View Mode Toggle */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative min-w-[180px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="업무, 담당자, 내용 검색..."
              className="w-full pl-8 pr-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* View Toggle (Table vs List vs Kanban) */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              id="btn-view-table"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-all ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="고밀도 표 형태 보기"
            >
              <TableIcon className="w-3 h-3" />
              <span className="hidden sm:inline">표 보기</span>
            </button>
            <button
              id="btn-view-list"
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-all ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="리스트 카드 보기"
            >
              <ListTodo className="w-3 h-3" />
              <span className="hidden sm:inline">체크리스트</span>
            </button>
            <button
              id="btn-view-kanban"
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="칸반 보드 보기"
            >
              <Columns3 className="w-3 h-3" />
              <span className="hidden sm:inline">칸반보드</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Row: Categories, Priorities, Assignees */}
      <div className="flex flex-wrap items-center gap-1.5 py-1.5 border-y border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
          <Filter className="w-3 h-3" />
          <span>필터:</span>
        </div>

        {/* Priority Filter */}
        <select
          value={selectedPriority}
          onChange={(e) => setSelectedPriority(e.target.value as any)}
          className="text-xs px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-hidden"
        >
          <option value="all">우선순위: 전체</option>
          <option value="urgent">🔴 긴급</option>
          <option value="high">🟠 높음</option>
          <option value="medium">🔵 보통</option>
          <option value="low">⚪ 낮음</option>
        </select>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value as any)}
          className="text-xs px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-hidden"
        >
          <option value="all">카테고리: 전체</option>
          {Object.entries(CATEGORIES).map(([key, info]) => (
            <option key={key} value={key}>
              {info.name}
            </option>
          ))}
        </select>

        {/* Team Member Filter */}
        <select
          value={selectedAssigneeId || 'all'}
          onChange={(e) => onSelectAssignee(e.target.value === 'all' ? null : e.target.value)}
          className="text-xs px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-hidden"
        >
          <option value="all">담당자: 전체 팀원</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              👤 {m.name} ({m.role})
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 px-1.5 py-0.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
          >
            <X className="w-3 h-3" />
            <span>초기화</span>
          </button>
        )}
      </div>

      {/* Quick Add Bar */}
      <form onSubmit={handleQuickAdd} className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5">
          <div className="flex-1">
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="⚡ 새 업무 제목을 입력하고 Enter를 누르세요..."
              className="w-full text-xs px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
            {/* Assignee select */}
            <select
              value={quickAssignee}
              onChange={(e) => setQuickAssignee(e.target.value)}
              className="text-xs px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            {/* Category select */}
            <select
              value={quickCategory}
              onChange={(e) => setQuickCategory(e.target.value as TaskCategory)}
              className="text-xs px-1.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              {Object.entries(CATEGORIES).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.name}
                </option>
              ))}
            </select>

            {/* Priority select */}
            <select
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
              className="text-xs px-1.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="urgent">긴급</option>
              <option value="high">높음</option>
              <option value="medium">보통</option>
              <option value="low">낮음</option>
            </select>

            {/* Submit Button */}
            <button
              type="submit"
              className="px-2.5 py-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all shadow-2xs active:scale-95 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>등록</span>
            </button>
          </div>
        </div>
      </form>

      {/* Main View Area */}
      {viewMode === 'table' ? (
        /* High Density Table View */
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-[10px] uppercase tracking-tighter text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="p-2.5 w-10 text-center">완료</th>
                <th className="p-2.5 min-w-[220px]">업무명 및 세부 체크</th>
                <th className="p-2.5 w-32">담당자</th>
                <th className="p-2.5 w-24">카테고리</th>
                <th className="p-2.5 w-20">우선순위</th>
                <th className="p-2.5 w-28">상태</th>
                <th className="p-2.5 w-20">예정</th>
                <th className="p-2.5 w-16 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 font-medium">
                    등록된 업무가 없습니다.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const assignee = members.find((m) => m.id === task.assigneeId);
                  const isDone = task.status === 'done';
                  const isBlocked = task.status === 'blocked';
                  const isInProgress = task.status === 'in_progress';
                  const subtasks = task.subtasks || [];
                  const completedSubtasks = subtasks.filter((st) => st.completed).length;
                  const isRowExpanded = expandedTaskId === task.id;

                  const categoryCfg = CATEGORIES[task.category] || CATEGORIES.other;
                  const priorityCfg = PRIORITIES[task.priority] || PRIORITIES.medium;

                  return (
                    <React.Fragment key={task.id}>
                      <tr className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                        isDone ? 'bg-emerald-50/10 dark:bg-emerald-950/5' : isInProgress ? 'bg-indigo-50/20 dark:bg-indigo-950/10' : ''
                      }`}>
                        {/* 1. Checkbox */}
                        <td className="p-2.5 text-center">
                          <button
                            onClick={() => {
                              const nextStatus: TaskStatus = isDone ? 'in_progress' : 'done';
                              onStatusChange(task.id, nextStatus);
                              if (!isDone) {
                                confetti({ particleCount: 30, spread: 45, origin: { y: 0.7 } });
                              }
                            }}
                            className={`w-4 h-4 rounded mx-auto flex items-center justify-center transition-all ${
                              isDone
                                ? 'bg-emerald-500 text-white shadow-2xs'
                                : 'border border-slate-300 dark:border-slate-600 hover:border-indigo-500 text-transparent'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                          </button>
                        </td>

                        {/* 2. Title & Subtask badge */}
                        <td className="p-2.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              onClick={() => onEditTask(task)}
                              className={`font-semibold cursor-pointer hover:underline ${
                                isDone
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {task.title}
                            </span>
                            {subtasks.length > 0 && (
                              <button
                                onClick={() => setExpandedTaskId(isRowExpanded ? null : task.id)}
                                className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400"
                              >
                                <span>{completedSubtasks}/{subtasks.length}</span>
                                {isRowExpanded ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                              </button>
                            )}
                          </div>
                          {task.description && (
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-md">
                              {task.description}
                            </p>
                          )}
                        </td>

                        {/* 3. Assignee */}
                        <td className="p-2.5">
                          {assignee ? (
                            <div className="flex items-center gap-1.5">
                              <div className={`w-5 h-5 rounded-full bg-gradient-to-tr ${assignee.avatarBg} text-white flex items-center justify-center text-[9px] font-bold`}>
                                {assignee.name.slice(0, 1)}
                              </div>
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                {assignee.name}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400">미지정</span>
                          )}
                        </td>

                        {/* 4. Category */}
                        <td className="p-2.5">
                          <span className={`px-1.5 py-0.2 text-[10px] font-bold uppercase rounded border ${categoryCfg.bg} ${categoryCfg.color}`}>
                            {categoryCfg.name}
                          </span>
                        </td>

                        {/* 5. Priority */}
                        <td className="p-2.5">
                          <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 text-[10px] font-bold rounded border ${priorityCfg.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${priorityCfg.dot}`}></span>
                            {priorityCfg.name}
                          </span>
                        </td>

                        {/* 6. Status Selector */}
                        <td className="p-2.5">
                          <select
                            value={task.status}
                            onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                            className={`text-[10px] font-bold rounded px-1.5 py-0.5 border cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${
                              task.status === 'done'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : task.status === 'in_progress'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300'
                                : task.status === 'blocked'
                                ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300'
                                : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            <option value="todo">대기</option>
                            <option value="in_progress">진행중</option>
                            <option value="done">완료</option>
                            <option value="blocked">보류</option>
                          </select>
                        </td>

                        {/* 7. Due Time */}
                        <td className="p-2.5 font-mono text-[10px] text-slate-500">
                          {task.dueTime || '-'}
                        </td>

                        {/* 8. Actions */}
                        <td className="p-2.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => onEditTask(task)}
                              className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                              title="수정"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => onDeleteTask(task.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded"
                              title="삭제"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Subtask Rows */}
                      {isRowExpanded && (
                        <tr className="bg-slate-50/60 dark:bg-slate-800/40">
                          <td colSpan={8} className="p-3 pl-12 border-b border-slate-100 dark:border-slate-800">
                            <div className="space-y-1.5 max-w-xl">
                              <div className="text-[10px] font-bold text-slate-500 uppercase">
                                세부 체크리스트 ({completedSubtasks}/{subtasks.length})
                              </div>
                              {subtasks.map((st) => (
                                <div
                                  key={st.id}
                                  onClick={() => onSubtaskToggle(task.id, st.id, !st.completed)}
                                  className="flex items-center gap-2 cursor-pointer text-xs"
                                >
                                  <input
                                    type="checkbox"
                                    checked={st.completed}
                                    onChange={() => {}}
                                    className="rounded text-indigo-600"
                                  />
                                  <span className={st.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}>
                                    {st.title}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : viewMode === 'list' ? (
        /* List Mode */
        <div className="space-y-2 pt-1">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-10 px-4 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">
              <ListTodo className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                해당 조건의 일일 업무가 없습니다.
              </h3>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                members={members}
                onStatusChange={onStatusChange}
                onSubtaskToggle={onSubtaskToggle}
                onAddSubtask={onAddSubtask}
                onEditTask={onEditTask}
                onDeleteTask={onDeleteTask}
                onAiBreakdown={onAiBreakdown}
                isAiLoading={isAiLoading}
              />
            ))
          )}
        </div>
      ) : (
        /* Kanban Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-1">
          {kanbanColumns.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.status);

            return (
              <div
                key={col.status}
                className="bg-slate-50/70 dark:bg-slate-800/40 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-800 flex flex-col min-h-[380px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-slate-700/80">
                  <div className="flex items-center gap-1.5">
                    {col.icon}
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {col.title}
                    </h3>
                  </div>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
                    {colTasks.length}
                  </span>
                </div>

                {/* Column Cards */}
                <div className="space-y-2 flex-1 overflow-y-auto max-h-[600px] pr-0.5">
                  {colTasks.length === 0 ? (
                    <div className="text-center py-6 text-[10px] text-slate-400">
                      업무 없음
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        members={members}
                        onStatusChange={onStatusChange}
                        onSubtaskToggle={onSubtaskToggle}
                        onAddSubtask={onAddSubtask}
                        onEditTask={onEditTask}
                        onDeleteTask={onDeleteTask}
                        onAiBreakdown={onAiBreakdown}
                        isAiLoading={isAiLoading}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
