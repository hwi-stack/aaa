import React, { useState, useEffect, useCallback } from 'react';
import {
  Navbar,
} from './components/Navbar';
import {
  TaskStatsOverview,
} from './components/TaskStatsOverview';
import {
  TeamMemberDashboard,
} from './components/TeamMemberDashboard';
import {
  TaskChecklistBoard,
} from './components/TaskChecklistBoard';
import {
  TaskModal,
} from './components/TaskModal';
import {
  TeamMemberModal,
} from './components/TeamMemberModal';
import {
  AiBriefingModal,
} from './components/AiBriefingModal';
import {
  ExportReportModal,
} from './components/ExportReportModal';
import {
  ActivityFeed,
} from './components/ActivityFeed';
import {
  DailyTask,
  TeamMember,
  ActivityLog,
  TaskStatus,
  MemberWorkStatus,
} from './types';
import {
  INITIAL_MEMBERS,
  INITIAL_TASKS,
  INITIAL_ACTIVITY,
} from './data/initialData';
import { Sparkles, Bell, CheckCircle } from 'lucide-react';

export default function App() {
  const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [tasks, setTasks] = useState<DailyTask[]>(INITIAL_TASKS);
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_MEMBERS);
  const [activities, setActivities] = useState<ActivityLog[]>(INITIAL_ACTIVITY);

  // Filters
  const [activeStatusFilter, setActiveStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string | null>(null);

  // UI Modals & Drawers
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<DailyTask | null>(null);
  const [defaultAssigneeForNewTask, setDefaultAssigneeForNewTask] = useState<string | undefined>();
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isAiBriefingOpen, setIsAiBriefingOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [showActivityFeed, setShowActivityFeed] = useState(false);

  // AI & Sync Status
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiBriefingData, setAiBriefingData] = useState<any>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dark theme
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ----------------- DATA FETCHING & SYNC ----------------- //
  const fetchData = useCallback(async () => {
    setIsSyncing(true);
    try {
      const [tasksRes, teamRes, actRes] = await Promise.allSettled([
        fetch(`/api/tasks?date=${selectedDate}`),
        fetch('/api/team'),
        fetch('/api/activity'),
      ]);

      if (tasksRes.status === 'fulfilled' && tasksRes.value.ok) {
        const data = await tasksRes.value.json();
        setTasks(data);
      }
      if (teamRes.status === 'fulfilled' && teamRes.value.ok) {
        const data = await teamRes.value.json();
        setMembers(data);
      }
      if (actRes.status === 'fulfilled' && actRes.value.ok) {
        const data = await actRes.value.json();
        setActivities(data);
      }
    } catch (err) {
      console.warn('API sync error (using local state fallback):', err);
    } finally {
      setIsSyncing(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchData();
    // Periodic light polling for real-time multi-user feel
    const interval = setInterval(() => {
      fetchData();
    }, 6000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // ----------------- TASK ACTIONS ----------------- //
  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t))
    );

    try {
      const res = await fetch(`/api/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubtaskToggle = async (taskId: string, subtaskId: string, completed: boolean) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updatedSubtasks = t.subtasks.map((st) =>
            st.id === subtaskId ? { ...st, completed } : st
          );
          return { ...t, subtasks: updatedSubtasks, updatedAt: new Date().toISOString() };
        }
        return t;
      })
    );

    try {
      const res = await fetch(`/api/tasks/${taskId}/subtasks/${subtaskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubtaskDirect = async (taskId: string, title: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newSubtask = {
      id: `st-${Date.now()}`,
      title,
      completed: false,
    };
    const updatedSubtasks = [...task.subtasks, newSubtask];

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, subtasks: updatedSubtasks } : t))
    );

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...task, subtasks: updatedSubtasks }),
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveTask = async (taskData: Partial<DailyTask>) => {
    try {
      if (taskData.id) {
        // Update existing task
        const res = await fetch(`/api/tasks/${taskData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData),
        });
        if (res.ok) {
          const updated = await res.json();
          setTasks((prev) => prev.map((t) => (t.id === taskData.id ? updated : t)));
          showToast('업무가 성공적으로 수정되었습니다.');
        }
      } else {
        // Create new task
        const res = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...taskData,
            date: selectedDate,
          }),
        });
        if (res.ok) {
          const created = await res.json();
          setTasks((prev) => [created, ...prev]);
          showToast('새 일일 업무가 등록되었습니다.');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickCreateTask = async (taskData: Partial<DailyTask>) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...taskData,
          date: selectedDate,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setTasks((prev) => [created, ...prev]);
        showToast(`[${taskData.title}] 업무가 등록되었습니다.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
      showToast('업무가 삭제되었습니다.');
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------- TEAM MEMBER ACTIONS ----------------- //
  const handleUpdateMemberStatus = async (memberId: string, status: MemberWorkStatus, statusMessage?: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, status, statusMessage: statusMessage ?? m.statusMessage } : m))
    );

    try {
      const res = await fetch(`/api/team/${memberId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, statusMessage }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMembers((prev) => prev.map((m) => (m.id === memberId ? updated : m)));
        showToast('근무 상태가 변경되었습니다.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMember = async (newMemberData: Partial<TeamMember>) => {
    try {
      const res = await fetch('/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMemberData),
      });
      if (res.ok) {
        const created = await res.json();
        setMembers((prev) => [...prev, created]);
        showToast(`${created.name}님이 팀원으로 등록되었습니다.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------- AI ACTIONS (GEMINI) ----------------- //
  const handleGenerateAiBriefing = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/daily-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          currentTasks: tasks,
          currentMembers: members,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiBriefingData(data);
      }
    } catch (err) {
      console.error('Error generating AI briefing:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleOpenAiBriefing = () => {
    setIsAiBriefingOpen(true);
    if (!aiBriefingData) {
      handleGenerateAiBriefing();
    }
  };

  const handleAiBreakdownGenerate = async (title: string, description: string, category: string): Promise<string[]> => {
    try {
      const res = await fetch('/api/ai/breakdown-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category }),
      });
      if (res.ok) {
        const data = await res.json();
        return (data.subtasks || []).map((st: any) => st.title);
      }
    } catch (err) {
      console.error('AI breakdown error:', err);
    }
    return [];
  };

  const handleDirectAiBreakdown = async (task: DailyTask) => {
    setIsAiLoading(true);
    showToast('AI가 세부 체크리스트를 분해하고 있습니다...');
    try {
      const generated = await handleAiBreakdownGenerate(task.title, task.description || '', task.category);
      if (generated && generated.length > 0) {
        const newSubtasks = generated.map((title, idx) => ({
          id: `st-ai-${Date.now()}-${idx}`,
          title,
          completed: false,
        }));
        const merged = [...(task.subtasks || []), ...newSubtasks];

        setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, subtasks: merged } : t)));

        await fetch(`/api/tasks/${task.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...task, subtasks: merged }),
        });
        showToast('AI 세부 체크리스트 항목이 추가되었습니다.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col font-sans">
      {/* Top Navigation */}
      <Navbar
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onOpenNewTaskModal={() => {
          setEditingTask(null);
          setDefaultAssigneeForNewTask(undefined);
          setIsTaskModalOpen(true);
        }}
        onOpenAiBriefing={handleOpenAiBriefing}
        onOpenTeamManager={() => setIsTeamModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onToggleActivityFeed={() => setShowActivityFeed(!showActivityFeed)}
        showActivityFeed={showActivityFeed}
        isSyncing={isSyncing}
        onRefresh={fetchData}
        isDark={isDark}
        onToggleDark={() => setIsDark(!isDark)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl w-full mx-auto px-3 sm:px-4 lg:px-6 py-3.5 space-y-3 flex-1">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-150">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* 1. Overall Team Progress & Status Counters */}
        <TaskStatsOverview
          tasks={tasks}
          activeStatusFilter={activeStatusFilter}
          onSelectStatusFilter={setActiveStatusFilter}
        />

        {/* 2. Team Member Progress & Live Status Board (Core Requested Feature) */}
        <TeamMemberDashboard
          members={members}
          tasks={tasks}
          selectedAssigneeId={selectedAssigneeId}
          onSelectAssignee={setSelectedAssigneeId}
          onQuickAddTaskForMember={(memberId) => {
            setEditingTask(null);
            setDefaultAssigneeForNewTask(memberId);
            setIsTaskModalOpen(true);
          }}
          onUpdateMemberStatus={handleUpdateMemberStatus}
        />

        {/* 3. Daily Checklist & Task Management Board */}
        <TaskChecklistBoard
          tasks={tasks}
          members={members}
          selectedDate={selectedDate}
          activeStatusFilter={activeStatusFilter}
          onSelectStatusFilter={setActiveStatusFilter}
          selectedAssigneeId={selectedAssigneeId}
          onSelectAssignee={setSelectedAssigneeId}
          onStatusChange={handleStatusChange}
          onSubtaskToggle={handleSubtaskToggle}
          onAddSubtask={handleAddSubtaskDirect}
          onQuickCreateTask={handleQuickCreateTask}
          onOpenNewTaskModal={() => {
            setEditingTask(null);
            setDefaultAssigneeForNewTask(undefined);
            setIsTaskModalOpen(true);
          }}
          onEditTask={(task) => {
            setEditingTask(task);
            setIsTaskModalOpen(true);
          }}
          onDeleteTask={handleDeleteTask}
          onAiBreakdown={handleDirectAiBreakdown}
          isAiLoading={isAiLoading}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 py-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px]">
          <span>일일업무 현황 체크리스트 & 실시간 팀 대시보드</span>
          <span className="text-[10px] text-slate-400">
            High Density Team Dashboard · Real-time Team Collaboration
          </span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
        members={members}
        selectedDate={selectedDate}
        defaultAssigneeId={defaultAssigneeForNewTask}
        onAiBreakdownGenerate={handleAiBreakdownGenerate}
      />

      <TeamMemberModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        members={members}
        onAddMember={handleAddMember}
        onUpdateMember={(id, updates) => {
          setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
        }}
      />

      <AiBriefingModal
        isOpen={isAiBriefingOpen}
        onClose={() => setIsAiBriefingOpen(false)}
        selectedDate={selectedDate}
        tasks={tasks}
        members={members}
        briefingData={aiBriefingData}
        isLoading={isAiLoading}
        onGenerateBriefing={handleGenerateAiBriefing}
      />

      <ExportReportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        selectedDate={selectedDate}
        tasks={tasks}
        members={members}
      />

      <ActivityFeed
        isOpen={showActivityFeed}
        onClose={() => setShowActivityFeed(false)}
        activities={activities}
        members={members}
      />
    </div>
  );
}
