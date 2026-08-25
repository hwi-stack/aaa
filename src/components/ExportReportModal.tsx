import React, { useState } from 'react';
import {
  X,
  FileDown,
  Copy,
  Check,
  Printer,
  FileText,
  Users,
} from 'lucide-react';
import { DailyTask, TeamMember } from '../types';
import { getFormattedDate } from '../utils/dateUtils';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string;
  tasks: DailyTask[];
  members: TeamMember[];
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  tasks,
  members,
}) => {
  const [copied, setCopied] = useState(false);
  const [groupBy, setGroupBy] = useState<'member' | 'status'>('member');

  if (!isOpen) return null;

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const blocked = tasks.filter((t) => t.status === 'blocked').length;
  const rate = total > 0 ? Math.round((done / total) * 100) : 0;

  const generateReportText = () => {
    let text = `📋 [일일 업무 현황 일보] - ${getFormattedDate(selectedDate)}\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `📊 팀 전체 요약: 총 ${total}건 | 완료 ${done}건 (${rate}%) | 진행중 ${inProgress}건 | 보류 ${blocked}건\n\n`;

    if (groupBy === 'member') {
      text += `👥 [팀원별 업무 진행 현황]\n\n`;
      members.forEach((m) => {
        const mTasks = tasks.filter((t) => t.assigneeId === m.id);
        const mDone = mTasks.filter((t) => t.status === 'done').length;
        const mRate = mTasks.length > 0 ? Math.round((mDone / mTasks.length) * 100) : 0;

        text += `▶ ${m.name} (${m.role}) [달성률 ${mRate}% (${mDone}/${mTasks.length})]\n`;
        if (mTasks.length === 0) {
          text += `   - (등록된 업무 없음)\n`;
        } else {
          mTasks.forEach((t) => {
            const statusIcon = t.status === 'done' ? '[완료]' : t.status === 'in_progress' ? '[진행]' : t.status === 'blocked' ? '[보류]' : '[대기]';
            text += `   • ${statusIcon} ${t.title}${t.dueTime ? ` (~${t.dueTime})` : ''}\n`;
            if (t.subtasks && t.subtasks.length > 0) {
              t.subtasks.forEach((st) => {
                text += `     ${st.completed ? '☑' : '☐'} ${st.title}\n`;
              });
            }
            if (t.notes) {
              text += `     ※ 메모: ${t.notes}\n`;
            }
          });
        }
        text += `\n`;
      });
    } else {
      text += `📌 [진행 상태별 업무 목록]\n\n`;
      const statuses: { key: string; label: string }[] = [
        { key: 'in_progress', label: '⚡ 진행 중인 업무' },
        { key: 'blocked', label: '⚠️ 보류 및 이슈 업무' },
        { key: 'todo', label: '📋 대기 업무' },
        { key: 'done', label: '✅ 완료된 업무' },
      ];

      statuses.forEach((s) => {
        const sTasks = tasks.filter((t) => t.status === s.key);
        text += `[${s.label}] (${sTasks.length}건)\n`;
        if (sTasks.length === 0) {
          text += `  - 없음\n`;
        } else {
          sTasks.forEach((t) => {
            const assignee = members.find((m) => m.id === t.assigneeId)?.name || '미정';
            text += `  • ${t.title} (담당: ${assignee})\n`;
          });
        }
        text += `\n`;
      });
    }

    text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `작성일시: ${new Date().toLocaleString('ko-KR')}\n`;
    return text;
  };

  const reportContent = generateReportText();

  const handleCopy = () => {
    navigator.clipboard.writeText(reportContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <FileDown className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                일일 업무 보고서 내보내기
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                메신저 공유 및 보고용 텍스트/인쇄 템플릿
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector Bar */}
        <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-slate-500">정렬 기준:</span>
            <button
              onClick={() => setGroupBy('member')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                groupBy === 'member'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              팀원별 묶어보기
            </button>
            <button
              onClick={() => setGroupBy('status')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                groupBy === 'status'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              진행 상태별 묶어보기
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs flex items-center gap-1 font-semibold"
              title="인쇄 뷰"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>인쇄</span>
            </button>
          </div>
        </div>

        {/* Text Preview */}
        <div className="p-6 overflow-y-auto flex-1">
          <textarea
            readOnly
            value={reportContent}
            rows={14}
            className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-hidden resize-none leading-relaxed"
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
          <span className="text-xs text-slate-500">
            Slack, Notion, 잔디, 카카오톡 등에 바로 붙여넣을 수 있습니다.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-sm"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '복사 완료!' : '클립보드에 복사'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
