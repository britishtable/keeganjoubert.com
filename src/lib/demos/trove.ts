// State for the Student Trove demo. Mirrors how the real app behaves; the wording of messages is the app's own.

export interface ClassBlock { code: string; name: string; day: number; start: number; length: number; color: string; week?: 'A' | 'B' }
export type Attendance = 'attended' | 'missed' | 'cancelled';
export interface Course { code: string; name: string; color: string; allowed: number; missed: number }
export interface State { courses: Record<string, Course>; sessions: Record<string, Attendance | null> }
export interface Task { title: string; due: string; every: number; done: string[] }

// The colours are the app's course palette, as in its timetable screenshots.
export function importTimetable(): ClassBlock[] {
  return [
    { code: 'CSC3003S', name: 'Advanced Programming', day: 0, start: 8, length: 1, color: '#7e57c2' },
    { code: 'FTX2020F', name: 'Business Finance', day: 1, start: 9, length: 1.5, color: '#43a047' },
    { code: 'BUS2010S', name: 'Marketing I', day: 0, start: 10, length: 1, color: '#8d6e63', week: 'A' },
    { code: 'BUS2010S', name: 'Marketing I', day: 2, start: 10, length: 1, color: '#8d6e63', week: 'A' },
    { code: 'BUS2010S', name: 'Marketing I', day: 4, start: 10, length: 1, color: '#8d6e63', week: 'A' },
    { code: 'BUS2010S', name: 'Marketing I', day: 1, start: 11, length: 1, color: '#8d6e63', week: 'B' },
    { code: 'CSC3002F', name: 'Networks', day: 0, start: 13, length: 1.5, color: '#5c6bc0' },
    { code: 'CSC3002F', name: 'Networks', day: 3, start: 13, length: 1.5, color: '#5c6bc0' },
    { code: 'CSC3003S', name: 'Advanced Programming', day: 4, start: 12, length: 2, color: '#7e57c2', week: 'B' },
    { code: 'BUS3038S', name: 'Intro to Projects', day: 1, start: 14, length: 2, color: '#26a69a' },
    { code: 'BUS3039F', name: 'People Management', day: 2, start: 15, length: 1, color: '#f4511e' },
  ];
}

export function startState(): State {
  return {
    courses: {
      networks: { code: 'CSC3002F', name: 'Networks & Operating Systems', color: '#5c6bc0', allowed: 4, missed: 2 },
      programming: { code: 'CSC3003S', name: 'Advanced Programming & Algorithms', color: '#7e57c2', allowed: 4, missed: 0 },
    },
    sessions: { programming: null, networks: null },
  };
}

/** Record today's answer for a session. Changing your answer replaces the old one. */
export function markAttendance(state: State, id: string, choice: Attendance): State {
  const before = state.sessions[id];
  const course = state.courses[id];
  const missed = course.missed - (before === 'missed' ? 1 : 0) + (choice === 'missed' ? 1 : 0);
  return { courses: { ...state.courses, [id]: { ...course, missed } }, sessions: { ...state.sessions, [id]: choice } };
}

export function attendanceMessage(remaining: number, allowed: number): string {
  if (remaining === 1) return 'Only 1 absence left! Be careful not to miss any more classes.';
  return `You have ${remaining} absences remaining out of ${allowed} allowed.`;
}

/** Tick a recurring task: it moves on by its interval and remembers the day it was done. */
export function completeRecurring(task: Task): Task {
  const next = new Date(`${task.due}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + task.every);
  return { ...task, due: next.toISOString().slice(0, 10), done: [...task.done, task.due] };
}

export const heatLevel = (count: number) => Math.min(4, Math.max(0, count));
