import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data store for live multi-client sync with fallback seed data
let teamMembers = [
  {
    id: 'm-1',
    name: '김민수',
    role: '프로덕트 리드 / 팀장',
    department: '기획전략팀',
    avatarBg: 'from-blue-600 to-indigo-600',
    status: 'active',
    statusMessage: '2분기 로드맵 검토 및 주간 회의 진행',
    email: 'minsu.kim@company.io',
  },
  {
    id: 'm-2',
    name: '이지은',
    role: '시니어 프론트엔드',
    department: '개발팀',
    avatarBg: 'from-emerald-500 to-teal-600',
    status: 'focus',
    statusMessage: '체크리스트 실시간 동기화 모듈 구현 중 🚀',
    email: 'jieun.lee@company.io',
  },
  {
    id: 'm-3',
    name: '박서준',
    role: '백엔드 엔지니어',
    department: '개발팀',
    avatarBg: 'from-violet-600 to-purple-600',
    status: 'active',
    statusMessage: 'API 응답 속도 최적화 및 DB 인덱싱',
    email: 'seojun.park@company.io',
  },
  {
    id: 'm-4',
    name: '최유진',
    role: 'UI/UX 디자이너',
    department: '디자인팀',
    avatarBg: 'from-pink-500 to-rose-600',
    status: 'meeting',
    statusMessage: '고객사 인터뷰 및 피드백 청취 중 (~16:00)',
    email: 'yujin.choi@company.io',
  },
  {
    id: 'm-5',
    name: '정재원',
    role: '운영 & CX 매니저',
    department: '운영팀',
    avatarBg: 'from-amber-500 to-orange-600',
    status: 'away',
    statusMessage: '외근 (고객 미팅 후 17시 복귀)',
    email: 'jaewon.jung@company.io',
  },
];

const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const todayStr = getTodayString();

let tasks = [
  {
    id: 't-1',
    title: '신규 기능 요구사항 정의서(PRD) 최종 검토',
    description: 'Q3 신규 배포 기능에 대한 이해관계자 검토 및 승인 요청',
    assigneeId: 'm-1',
    date: todayStr,
    status: 'in_progress',
    priority: 'high',
    category: 'planning',
    estimatedHours: 3,
    dueTime: '15:00',
    subtasks: [
      { id: 'st-1-1', title: '핵심 유저 플로우 다이어그램 추가', completed: true },
      { id: 'st-1-2', title: '개발팀 기술 스택 협의', completed: true },
      { id: 'st-1-3', title: '기획안 최종 승인 메일 발송', completed: false },
    ],
    notes: '기획서 3페이지의 실시간 알림 정책 보완 필요',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 't-2',
    title: '일일 업무 대시보드 실시간 반응형 UI 개발',
    description: '팀원별 체크리스트 카드 및 진행률 링 컴포넌트 완성',
    assigneeId: 'm-2',
    date: todayStr,
    status: 'in_progress',
    priority: 'urgent',
    category: 'dev',
    estimatedHours: 4,
    dueTime: '17:30',
    subtasks: [
      { id: 'st-2-1', title: 'Tailwind 4 기반 다크/라이트 테마 완성', completed: true },
      { id: 'st-2-2', title: '필터 및 검색 바 인터랙션 적용', completed: true },
      { id: 'st-2-3', title: '원클릭 체크리스트 서브태스크 추가', completed: false },
      { id: 'st-2-4', title: '모바일 뷰 터치 타깃 44px 최적화', completed: false },
    ],
    notes: '애니메이션은 motion/react 사용',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
  {
    id: 't-3',
    title: '체크리스트 상태 동기화 REST API 서버 구축',
    description: 'Express 서버 API 엔드포인트 및 Gemini 요약 연동 구현',
    assigneeId: 'm-3',
    date: todayStr,
    status: 'done',
    priority: 'high',
    category: 'dev',
    estimatedHours: 3.5,
    dueTime: '14:00',
    subtasks: [
      { id: 'st-3-1', title: '태스크 CRUD 및 서브태스크 API 라우터', completed: true },
      { id: 'st-3-2', title: '팀원 상태 업데이트 라우트', completed: true },
      { id: 'st-3-3', title: 'Gemini 3.7 Flash 일일 브리핑 핸들러', completed: true },
    ],
    notes: '서버 측 에러 로깅 정상 작동 확인됨',
    createdAt: new Date(Date.now() - 3600000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
  },
  {
    id: 't-4',
    title: '디자인 시스템 v2.0 컴포넌트 가이드 정리',
    description: 'Figma 디자인 토큰 및 컴포넌트 라이브러리 싱크 맞춤',
    assigneeId: 'm-4',
    date: todayStr,
    status: 'done',
    priority: 'medium',
    category: 'design',
    estimatedHours: 2.5,
    dueTime: '12:00',
    subtasks: [
      { id: 'st-4-1', title: '아이콘 셋 검수 및 명명 규칙 통일', completed: true },
      { id: 'st-4-2', title: '컴포넌트 상태별(Hover/Active) 명세 작성', completed: true },
    ],
    notes: '피그마 라이브러리 게시 완료',
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 't-5',
    title: '주요 고객사 Q&A 응대 및 온보딩 지원',
    description: '신규 계약 고객사 3곳 대상 시스템 초기 세팅 가이드 전달',
    assigneeId: 'm-5',
    date: todayStr,
    status: 'in_progress',
    priority: 'high',
    category: 'meeting',
    estimatedHours: 3,
    dueTime: '16:30',
    subtasks: [
      { id: 'st-5-1', title: 'A사 계정 권한 발급 및 확인', completed: true },
      { id: 'st-5-2', title: 'B사 온보딩 화상 미팅', completed: true },
      { id: 'st-5-3', title: 'C사 질의사항 답변서 발송', completed: false },
    ],
    notes: 'C사는 추가 데이터 이관 문의 있음',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 't-6',
    title: '서버 인프라 보안 패치 및 모니터링 경보 점검',
    description: '클라우드 인스턴스 보안 업데이트 및 CPU/메모리 부하 점검',
    assigneeId: 'm-3',
    date: todayStr,
    status: 'todo',
    priority: 'medium',
    category: 'admin',
    estimatedHours: 2,
    dueTime: '18:00',
    subtasks: [
      { id: 'st-6-1', title: '패키지 의존성 보안 스캔', completed: false },
      { id: 'st-6-2', title: '경보 임계치 재설정', completed: false },
    ],
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 't-7',
    title: '외부 결제 게이트웨이(PG) 연동 테스트',
    description: '샌드박스 환경에서 결제 승인/취소 웹훅 응답 검증',
    assigneeId: 'm-2',
    date: todayStr,
    status: 'blocked',
    priority: 'urgent',
    category: 'dev',
    estimatedHours: 3,
    dueTime: '17:00',
    subtasks: [
      { id: 'st-7-1', title: '테스트 키 발급 요청', completed: true },
      { id: 'st-7-2', title: 'PG사 방화벽 오픈 대기 중', completed: false },
    ],
    notes: 'PG사 담당자 승인 회신 대기 중 (내일 오전 재확인)',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
];

let activityLogs = [
  {
    id: 'act-1',
    memberId: 'm-3',
    memberName: '박서준',
    taskId: 't-3',
    taskTitle: '체크리스트 상태 동기화 REST API 서버 구축',
    action: 'completed',
    details: '업무를 100% 완료 처리했습니다.',
    timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
  },
  {
    id: 'act-2',
    memberId: 'm-2',
    memberName: '이지은',
    taskId: 't-7',
    taskTitle: '외부 결제 게이트웨이(PG) 연동 테스트',
    action: 'blocked',
    details: 'PG사 승인 대기로 인해 상태를 [보류/이슈]로 전환했습니다.',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
  {
    id: 'act-3',
    memberId: 'm-4',
    memberName: '최유진',
    taskId: 't-4',
    taskTitle: '디자인 시스템 v2.0 컴포넌트 가이드 정리',
    action: 'completed',
    details: '피그마 라이브러리 검수를 완료했습니다.',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

function logActivity(memberId: string, action: string, details: string, taskId?: string, taskTitle?: string) {
  const member = teamMembers.find((m) => m.id === memberId);
  const newLog = {
    id: 'act-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    memberId,
    memberName: member ? member.name : '팀원',
    taskId,
    taskTitle,
    action,
    details,
    timestamp: new Date().toISOString(),
  };
  activityLogs.unshift(newLog);
  if (activityLogs.length > 50) {
    activityLogs = activityLogs.slice(0, 50);
  }
  return newLog;
}

// ----------------- API ROUTES ----------------- //

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Team members
app.get('/api/team', (req: Request, res: Response) => {
  res.json(teamMembers);
});

app.post('/api/team', (req: Request, res: Response) => {
  const { name, role, department, avatarBg, status, statusMessage, email } = req.body;
  if (!name || !role) {
    return res.status(400).json({ error: 'Name and role are required' });
  }
  const newMember = {
    id: 'm-' + Date.now(),
    name,
    role,
    department: department || '일반팀',
    avatarBg: avatarBg || 'from-indigo-600 to-purple-600',
    status: status || 'active',
    statusMessage: statusMessage || '새 팀원으로 참여했습니다.',
    email: email || '',
  };
  teamMembers.push(newMember);
  logActivity(newMember.id, 'created', `${newMember.name}님이 팀에 합류했습니다.`);
  res.status(201).json(newMember);
});

app.patch('/api/team/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, statusMessage } = req.body;
  const memberIndex = teamMembers.findIndex((m) => m.id === id);
  if (memberIndex === -1) {
    return res.status(404).json({ error: 'Team member not found' });
  }

  if (status) teamMembers[memberIndex].status = status;
  if (statusMessage !== undefined) teamMembers[memberIndex].statusMessage = statusMessage;

  logActivity(id, 'status_change', `근무 상태를 [${status || teamMembers[memberIndex].status}] (${statusMessage || ''})로 변경했습니다.`);
  res.json(teamMembers[memberIndex]);
});

// Tasks
app.get('/api/tasks', (req: Request, res: Response) => {
  const { date, assigneeId, status } = req.query;
  let filtered = [...tasks];

  if (date) {
    filtered = filtered.filter((t) => t.date === date);
  }
  if (assigneeId) {
    filtered = filtered.filter((t) => t.assigneeId === assigneeId);
  }
  if (status) {
    filtered = filtered.filter((t) => t.status === status);
  }

  res.json(filtered);
});

app.post('/api/tasks', (req: Request, res: Response) => {
  const { title, description, assigneeId, date, priority, category, estimatedHours, dueTime, subtasks, notes } = req.body;

  if (!title || !assigneeId) {
    return res.status(400).json({ error: 'Title and assignee are required' });
  }

  const parsedSubtasks = Array.isArray(subtasks)
    ? subtasks.map((st: any, idx: number) => ({
        id: st.id || `st-${Date.now()}-${idx}`,
        title: st.title || st,
        completed: !!st.completed,
      }))
    : [];

  const newTask = {
    id: 't-' + Date.now(),
    title,
    description: description || '',
    assigneeId,
    date: date || getTodayString(),
    status: req.body.status || 'todo',
    priority: priority || 'medium',
    category: category || 'planning',
    estimatedHours: estimatedHours ? Number(estimatedHours) : undefined,
    dueTime: dueTime || undefined,
    subtasks: parsedSubtasks,
    notes: notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  logActivity(assigneeId, 'created', `신규 업무 [${title}]을(를) 등록했습니다.`, newTask.id, title);
  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const taskIndex = tasks.findIndex((t) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const prev = tasks[taskIndex];
  const updatedTask = {
    ...prev,
    ...req.body,
    id: prev.id,
    updatedAt: new Date().toISOString(),
  };

  if (req.body.status === 'done' && prev.status !== 'done') {
    updatedTask.completedAt = new Date().toISOString();
  }

  tasks[taskIndex] = updatedTask;
  logActivity(updatedTask.assigneeId, 'status_change', `업무 [${updatedTask.title}]의 정보를 수정했습니다.`, updatedTask.id, updatedTask.title);
  res.json(updatedTask);
});

app.patch('/api/tasks/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const taskIndex = tasks.findIndex((t) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const prev = tasks[taskIndex];
  const isDone = status === 'done';
  
  // If moving to done, check all subtasks if desired, or keep as is
  tasks[taskIndex].status = status;
  tasks[taskIndex].updatedAt = new Date().toISOString();
  if (isDone) {
    tasks[taskIndex].completedAt = new Date().toISOString();
  }

  const statusKoreanMap: Record<string, string> = {
    todo: '대기',
    in_progress: '진행중',
    done: '완료',
    blocked: '보류/이슈',
  };

  logActivity(
    prev.assigneeId,
    isDone ? 'completed' : status === 'blocked' ? 'blocked' : 'status_change',
    `업무 상태를 [${statusKoreanMap[status] || status}]로 변경했습니다.`,
    prev.id,
    prev.title
  );

  res.json(tasks[taskIndex]);
});

app.patch('/api/tasks/:id/subtasks/:subtaskId', (req: Request, res: Response) => {
  const { id, subtaskId } = req.params;
  const { completed } = req.body;
  const taskIndex = tasks.findIndex((t) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const task = tasks[taskIndex];
  const stIndex = task.subtasks.findIndex((st) => st.id === subtaskId);
  if (stIndex === -1) {
    return res.status(404).json({ error: 'Subtask not found' });
  }

  task.subtasks[stIndex].completed = completed;
  task.updatedAt = new Date().toISOString();

  // If all subtasks completed, optionally auto-update status or keep
  const allCompleted = task.subtasks.every((st) => st.completed);
  if (allCompleted && task.subtasks.length > 0 && task.status === 'todo') {
    task.status = 'in_progress';
  }

  logActivity(
    task.assigneeId,
    'subtask_toggle',
    `체크리스트 항목 [${task.subtasks[stIndex].title}]을(를) ${completed ? '완료' : '미완료'} 처리했습니다.`,
    task.id,
    task.title
  );

  res.json(task);
});

app.delete('/api/tasks/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const task = tasks.find((t) => t.id === id);
  if (task) {
    logActivity(task.assigneeId, 'deleted', `업무 [${task.title}]을(를) 삭제했습니다.`, task.id, task.title);
  }
  tasks = tasks.filter((t) => t.id !== id);
  res.json({ success: true, id });
});

// Activity logs
app.get('/api/activity', (req: Request, res: Response) => {
  res.json(activityLogs);
});

// ----------------- AI ENDPOINTS (GEMINI API) ----------------- //

// Gemini AI Daily Summary & Workload Intelligence
app.post('/api/ai/daily-summary', async (req: Request, res: Response) => {
  try {
    const { date, currentTasks, currentMembers } = req.body;
    const taskList = currentTasks || tasks;
    const memberList = currentMembers || teamMembers;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return structured fallback response if no API key
      const total = taskList.length;
      const done = taskList.filter((t: any) => t.status === 'done').length;
      const inProgress = taskList.filter((t: any) => t.status === 'in_progress').length;
      const blocked = taskList.filter((t: any) => t.status === 'blocked').length;
      const rate = total > 0 ? Math.round((done / total) * 100) : 0;

      return res.json({
        headline: `오늘의 팀 달성률 ${rate}% (${done}/${total}건 완료)`,
        summary: `현재 팀원 ${memberList.length}명이 ${total}개의 업무를 수행 중이며, ${done}건이 완료되었습니다. 진행 중인 핵심 과제 ${inProgress}건과 이슈/보류 ${blocked}건에 대한 팀 내 공유가 요구됩니다.`,
        keyHighlights: [
          `전체 업무 진행률: ${rate}% 달성`,
          `집중 추진 과제: ${taskList.find((t: any) => t.status === 'in_progress')?.title || '주요 과제 진행 중'}`,
          `주의 사항: 보류/이슈 태스크 ${blocked}건 해결 협의 필요`,
        ],
        memberInsights: memberList.map((m: any) => {
          const mTasks = taskList.filter((t: any) => t.assigneeId === m.id);
          const mDone = mTasks.filter((t: any) => t.status === 'done').length;
          return {
            memberName: m.name,
            loadStatus: mTasks.length > 3 ? '과부하 주의' : '안정적',
            comment: `${m.name}님은 ${mTasks.length}건 중 ${mDone}건 완료 (${mTasks.length > 0 ? Math.round((mDone / mTasks.length) * 100) : 0}%)`,
          };
        }),
        actionRecommendations: [
          '보류 상태인 업무(PG 결제 연동 등)의 외부 담당자 컨택 상태를 확인하세요.',
          '오늘 마감 예정인 긴급 업무의 서브태스크 진척률을 점검하세요.',
          '퇴근 전 팀원별 미완료 업무 이월 여부를 결정하세요.',
        ],
        generatedAt: new Date().toISOString(),
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contextPayload = {
      targetDate: date || getTodayString(),
      members: memberList.map((m: any) => ({
        name: m.name,
        role: m.role,
        status: m.status,
        statusMessage: m.statusMessage,
      })),
      tasks: taskList.map((t: any) => {
        const assignee = memberList.find((m: any) => m.id === t.assigneeId)?.name || '담당자 미정';
        const subtaskDone = t.subtasks?.filter((st: any) => st.completed).length || 0;
        const subtaskTotal = t.subtasks?.length || 0;
        return {
          title: t.title,
          assignee,
          status: t.status,
          priority: t.priority,
          category: t.category,
          subtaskProgress: `${subtaskDone}/${subtaskTotal}`,
          notes: t.notes,
        };
      }),
    };

    const prompt = `당신은 실력 있는 애자일 스크럼 마스터이자 팀 운영 분석 전문가입니다.
제공된 팀의 일일 업무 현황 데이터를 분석하여, 팀 리더 및 팀원들이 빠르게 공유하고 실행할 수 있는 명확하고 전문적인 한국어 일일 브리핑 요약을 JSON으로 작성해주세요.

데이터:
${JSON.stringify(contextPayload, null, 2)}

반드시 유효한 JSON 형식으로만 응답해주세요 (마크다운 백틱 없이 순수 JSON):
{
  "headline": "핵심을 관통하는 한 줄 요약 (예: 전체 달성률 68%, 개발 파트 핵심 배포 및 결제 이슈 병목 해소 필요)",
  "summary": "오늘의 전반적인 업무 진척 현황과 분위기를 요약한 2-3문장",
  "keyHighlights": [
    "핵심 성과 또는 중요 진척 사항 1",
    "핵심 성과 또는 중요 진척 사항 2",
    "핵심 성과 또는 중요 진척 사항 3"
  ],
  "memberInsights": [
    {
      "memberName": "팀원 이름",
      "loadStatus": "안정" 또는 "과부하 주의" 또는 "집중 지원 필요",
      "comment": "해당 팀원의 업무 현황 및 피드백 한 줄"
    }
  ],
  "actionRecommendations": [
    "팀 차원에서 즉시 조치해야 할 추천 사항 1",
    "추천 사항 2",
    "추천 사항 3"
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const responseText = response.text || '{}';
    const parsed = JSON.parse(responseText);
    res.json({
      ...parsed,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error generating AI summary:', error);
    res.status(500).json({ error: error.message || 'AI 일일 요약 생성 실패' });
  }
});

// Gemini AI Subtask Breakdown Assistant
app.post('/api/ai/breakdown-task', async (req: Request, res: Response) => {
  try {
    const { title, description, category } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        subtasks: [
          { title: `${title} 세부 요구사항 정리 및 검토`, completed: false },
          { title: `${title} 1차 작업 및 구현/작성`, completed: false },
          { title: `${title} 피드백 수렴 및 수정 보완`, completed: false },
          { title: `${title} 최종 검수 및 산출물 공유`, completed: false },
        ],
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `업무 제목: "${title}"
업무 설명: "${description || ''}"
카테고리: "${category || ''}"

위 업무를 실행 가능한 3~5개의 구체적이고 실용적인 일일 체크리스트 서브태스크 항목으로 분해해 주세요.
반드시 JSON 형식으로만 반환하세요:
{
  "subtasks": [
    { "title": "구체적인 실행 단위 1" },
    { "title": "구체적인 실행 단위 2" },
    { "title": "구체적인 실행 단위 3" },
    { "title": "구체적인 실행 단위 4" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{"subtasks":[]}');
    const formattedSubtasks = (parsed.subtasks || []).map((st: any, idx: number) => ({
      id: `st-ai-${Date.now()}-${idx}`,
      title: st.title,
      completed: false,
    }));

    res.json({ subtasks: formattedSubtasks });
  } catch (error: any) {
    console.error('Error generating subtasks:', error);
    res.status(500).json({ error: error.message || '서브태스크 분해 실패' });
  }
});

// ----------------- VITE MIDDLEWARE SETUP ----------------- //

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 일일업무 현황 및 팀 대시보드 서버 가동 중: http://localhost:${PORT}`);
  });
}

startServer();
