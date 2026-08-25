import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Copy,
  Check,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  Users,
  Lightbulb,
  CheckCircle2,
} from 'lucide-react';
import { DailyTask, TeamMember } from '../types';
import { getFormattedDate } from '../utils/dateUtils';

interface AiBriefingData {
  headline: string;
  summary: string;
  keyHighlights: string[];
  memberInsights: {
    memberName: string;
    loadStatus: string;
    comment: string;
  }[];
  actionRecommendations: string[];
  generatedAt: string;
}

interface AiBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string;
  tasks: DailyTask[];
  members: TeamMember[];
  briefingData: AiBriefingData | null;
  isLoading: boolean;
  onGenerateBriefing: () => void;
}

export const AiBriefingModal: React.FC<AiBriefingModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  tasks,
  members,
  briefingData,
  isLoading,
  onGenerateBriefing,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const blocked = tasks.filter((t) => t.status === 'blocked').length;
  const rate = total > 0 ? Math.round((done / total) * 100) : 0;

  const handleCopyReport = () => {
    if (!briefingData) return;

    const formattedText = `📊 [일일 업무 현황 & AI 브리핑] - ${getFormattedDate(selectedDate)}
────────────────────────
🎯 팀 전체 달성률: ${rate}% (${done}/${total}건 완료, 진행중 ${inProgress}건, 이슈 ${blocked}건)

💡 AI 핵심 브리핑:
${briefingData.headline}

📝 현황 요약:
${briefingData.summary}

✨ 주요 성과 및 진척 사항:
${briefingData.keyHighlights?.map((h) => `• ${h}`).join('\n') || '• 주요 업무 진행'}

👥 팀원별 업무 현황:
${briefingData.memberInsights?.map((m) => `• ${m.memberName} [${m.loadStatus}]: ${m.comment}`).join('\n') || ''}

🚀 추천 조치 사항:
${briefingData.actionRecommendations?.map((r) => `✓ ${r}`).join('\n') || ''}
────────────────────────
(생성 시각: ${new Date(briefingData.generatedAt || Date.now()).toLocaleTimeString('ko-KR')})`;

    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-purple-500/5 to-indigo-500/5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  AI 일일 업무 브리핑 리포트
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                  Gemini 3.7 Flash
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {getFormattedDate(selectedDate)} 기준 팀 전체 업무 현황 분석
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs sm:text-sm">
          {isLoading ? (
            <div className="text-center py-16 space-y-3">
              <RefreshCw className="w-8 h-8 text-purple-600 animate-spin mx-auto" />
              <p className="font-bold text-slate-800 dark:text-slate-200">
                AI가 오늘의 일일 업무 현황을 다각도로 분석 중입니다...
              </p>
              <p className="text-xs text-slate-500">
                팀원별 달성률, 과부하 상태, 병목 이슈를 진단하고 있습니다.
              </p>
            </div>
          ) : briefingData ? (
            <>
              {/* Headline Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 dark:from-purple-950/40 to-indigo-50 dark:to-indigo-950/40 border border-purple-200 dark:border-purple-800/60">
                <div className="flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300 mb-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>오늘의 핵심 진단</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {briefingData.headline}
                </h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {briefingData.summary}
                </p>
              </div>

              {/* Key Highlights */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>주요 성과 및 추진 과제</span>
                </h4>
                <div className="grid grid-cols-1 gap-1.5">
                  {briefingData.keyHighlights?.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-start gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Member Workload Insights */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-blue-500" />
                  <span>팀원별 업무 부하 및 피드백</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {briefingData.memberInsights?.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          {m.memberName}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          m.loadStatus.includes('과부하') || m.loadStatus.includes('주의')
                            ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-900'
                            : 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900'
                        }`}>
                          {m.loadStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {m.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Recommendations */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>팀 차원의 권장 실행 방안</span>
                </h4>
                <div className="space-y-1.5">
                  {briefingData.actionRecommendations?.map((rec, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2"
                    >
                      <span className="text-amber-600 font-bold">✓</span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 space-y-3">
              <Sparkles className="w-10 h-10 text-purple-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                아직 생성된 브리핑이 없습니다.
              </p>
              <button
                onClick={onGenerateBriefing}
                className="px-4 py-2 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md transition-colors"
              >
                AI 일일 브리핑 생성하기
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
          <button
            onClick={onGenerateBriefing}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 py-1.5 px-3 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>분석 다시 실행</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyReport}
              disabled={!briefingData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 transition-colors disabled:opacity-50"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '복사 완료!' : '메신저 공유용 텍스트 복사'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl hover:opacity-90 transition-opacity"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
