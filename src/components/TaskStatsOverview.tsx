import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, ListTodo, TrendingUp } from 'lucide-react';
import { DailyTask, TaskStatus } from '../types';

interface TaskStatsOverviewProps {
  tasks: DailyTask[];
  activeStatusFilter: TaskStatus | 'all';
  onSelectStatusFilter: (status: TaskStatus | 'all') => void;
}

export const TaskStatsOverview: React.FC<TaskStatsOverviewProps> = ({
  tasks,
  activeStatusFilter,
  onSelectStatusFilter,
}) => {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const blocked = tasks.filter((t) => t.status === 'blocked').length;
  const todo = tasks.filter((t) => t.status === 'todo').length;

  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  // Calculate subtasks overall completion
  const allSubtasks = tasks.flatMap((t) => t.subtasks || []);
  const doneSubtasks = allSubtasks.filter((st) => st.completed).length;
  const subtaskRate = allSubtasks.length > 0 ? Math.round((doneSubtasks / allSubtasks.length) * 100) : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
      {/* 1. Overall Team Progress Banner */}
      <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl p-3.5 text-white shadow-xs flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-3 -bottom-3 w-20 h-20 bg-white/10 rounded-full blur-lg pointer-events-none"></div>
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-100 uppercase tracking-wider">오늘 팀 달성률</span>
            <TrendingUp className="w-3.5 h-3.5 text-indigo-200" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-black italic tracking-tight">{completionRate}%</span>
            <span className="text-[11px] text-indigo-100 font-medium">({done}/{total} 완료)</span>
          </div>
        </div>

        {/* Progress track */}
        <div className="mt-2.5">
          <div className="w-full bg-indigo-950/40 rounded-full h-1.5 overflow-hidden border border-white/20">
            <div
              className="bg-white h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-indigo-100 font-medium">
            <span>체크리스트 {doneSubtasks}/{allSubtasks.length} ({subtaskRate}%)</span>
            <span>{total - done}건 남음</span>
          </div>
        </div>
      </div>

      {/* 2. Total Tasks Card */}
      <button
        id="stat-card-all"
        onClick={() => onSelectStatusFilter('all')}
        className={`text-left p-3.5 rounded-xl border transition-all ${
          activeStatusFilter === 'all'
            ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-500 dark:border-indigo-600 shadow-xs ring-1 ring-indigo-500/20'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">전체 업무</span>
          <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
            <ListTodo className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-1.5">
          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{total}</div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">등록된 총 태스크</p>
        </div>
      </button>

      {/* 3. In Progress Tasks Card */}
      <button
        id="stat-card-in-progress"
        onClick={() => onSelectStatusFilter('in_progress')}
        className={`text-left p-3.5 rounded-xl border transition-all ${
          activeStatusFilter === 'in_progress'
            ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-500 dark:border-indigo-600 shadow-xs ring-1 ring-indigo-500/20'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-800'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">진행 중</span>
          <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Clock className="w-3.5 h-3.5 animate-spin-slow" />
          </div>
        </div>
        <div className="mt-1.5">
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tracking-tight">{inProgress}</div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">현재 수행 중인 업무</p>
        </div>
      </button>

      {/* 4. Done Tasks Card */}
      <button
        id="stat-card-done"
        onClick={() => onSelectStatusFilter('done')}
        className={`text-left p-3.5 rounded-xl border transition-all ${
          activeStatusFilter === 'done'
            ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 dark:border-emerald-600 shadow-xs ring-1 ring-emerald-500/20'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">완료</span>
          <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-1.5">
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">{done}</div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">완료된 태스크</p>
        </div>
      </button>

      {/* 5. Blocked/Issues or Todo Card */}
      <button
        id="stat-card-blocked"
        onClick={() => onSelectStatusFilter('blocked')}
        className={`text-left p-3.5 rounded-xl border transition-all ${
          activeStatusFilter === 'blocked'
            ? 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-500 dark:border-amber-600 shadow-xs ring-1 ring-amber-500/20'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-800'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">보류 및 이슈</span>
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
            blocked > 0
              ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 animate-pulse'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
          }`}>
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-1.5">
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tight">{blocked}</div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
            {blocked > 0 ? '협의/병목 지원 필요' : '대기: ' + todo + '건'}
          </p>
        </div>
      </button>
    </div>
  );
};
