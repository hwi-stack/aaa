import React from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Plus,
  Users,
  FileDown,
  RefreshCw,
  Sun,
  Moon,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { getFormattedDate, isToday, addDays } from '../utils/dateUtils';

interface NavbarProps {
  selectedDate: string;
  onDateChange: (newDate: string) => void;
  onOpenNewTaskModal: () => void;
  onOpenAiBriefing: () => void;
  onOpenTeamManager: () => void;
  onOpenExportModal: () => void;
  onToggleActivityFeed: () => void;
  showActivityFeed: boolean;
  isSyncing: boolean;
  onRefresh: () => void;
  isDark: boolean;
  onToggleDark: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedDate,
  onDateChange,
  onOpenNewTaskModal,
  onOpenAiBriefing,
  onOpenTeamManager,
  onOpenExportModal,
  onToggleActivityFeed,
  showActivityFeed,
  isSyncing,
  onRefresh,
  isDark,
  onToggleDark,
}) => {
  const handlePrevDay = () => onDateChange(addDays(selectedDate, -1));
  const handleNextDay = () => onDateChange(addDays(selectedDate, 1));
  const handleToday = () => {
    const d = new Date();
    const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    onDateChange(todayStr);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between h-14 gap-2.5">
          {/* Logo & Title */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white shadow-xs">
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight leading-none">
                  일일업무 현황 대시보드
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  실시간 공유 중
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                팀원별 일일 체크리스트 & 실시간 진행 현황
              </p>
            </div>
          </div>

          {/* Date Selector Navigation */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              id="btn-prev-day"
              onClick={handlePrevDay}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 transition-all shadow-2xs"
              title="이전 날짜"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-1.5 px-2">
              <CalendarIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                {getFormattedDate(selectedDate)}
              </span>
              {!isToday(selectedDate) && (
                <button
                  id="btn-go-today"
                  onClick={handleToday}
                  className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/40 hover:bg-indigo-100 px-1 py-0.2 rounded transition-colors"
                >
                  오늘
                </button>
              )}
            </div>
            <button
              id="btn-next-day"
              onClick={handleNextDay}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 transition-all shadow-2xs"
              title="다음 날짜"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
            {/* Sync status / Manual refresh */}
            <button
              id="btn-refresh-sync"
              onClick={onRefresh}
              className="p-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
              title="실시간 데이터 새로고침"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-indigo-600' : ''}`} />
            </button>

            {/* AI Daily Briefing Button */}
            <button
              id="btn-ai-briefing"
              onClick={onOpenAiBriefing}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>AI 일일 브리핑</span>
            </button>

            {/* Team Manager */}
            <button
              id="btn-team-manager"
              onClick={onOpenTeamManager}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
              title="팀원 관리 및 근무 상태"
            >
              <Users className="w-3.5 h-3.5" />
            </button>

            {/* Export Report */}
            <button
              id="btn-export-report"
              onClick={onOpenExportModal}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
              title="일일 보고서 내보내기"
            >
              <FileDown className="w-3.5 h-3.5" />
            </button>

            {/* Activity feed toggle */}
            <button
              id="btn-activity-toggle"
              onClick={onToggleActivityFeed}
              className={`p-1.5 rounded-lg transition-colors border ${
                showActivityFeed
                  ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 border-indigo-200 dark:border-indigo-800'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
              title="실시간 활동 피드"
            >
              <Activity className="w-3.5 h-3.5" />
            </button>

            {/* Dark mode toggle */}
            <button
              id="btn-theme-toggle"
              onClick={onToggleDark}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
              title={isDark ? '라이트 모드' : '다크 모드'}
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {/* Add Task Primary Button */}
            <button
              id="btn-add-task-navbar"
              onClick={onOpenNewTaskModal}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-xs transition-all active:scale-95 ml-0.5"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">업무 등록</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
