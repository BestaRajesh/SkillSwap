import { PracticeData, PracticeSession } from '../types/practice';

export const PRACTICE_STORAGE_KEY = 'skillswap_practice_data_v1';

const demoDate = (daysFromNow: number, hour: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const initialSessions: PracticeSession[] = [
  {
    id: 'practice-demo-react',
    title: 'Build a polished React portfolio',
    skillId: 'sk-web-dev',
    skillName: 'Web Development',
    description: 'Pair up to turn a small project into a portfolio-ready React experience. Bring an idea and we will plan, build, and review it together.',
    category: 'One-to-One Practice',
    dateTime: demoDate(2, 18),
    durationMinutes: 60,
    maxParticipants: 2,
    difficulty: 'Intermediate',
    meetingMode: 'Online',
    meetingDetails: 'Meeting link not added yet',
    hostId: 'p-alex',
    hostName: 'Alex Morgan',
    hostRole: 'Frontend Engineering Student',
    createdAt: new Date().toISOString(),
    status: 'Scheduled',
  },
  {
    id: 'practice-demo-python',
    title: 'Python problem-solving circle',
    skillId: 'sk-python',
    skillName: 'Python Programming',
    description: 'Work through practical Python exercises as a group, compare approaches, and leave with a few patterns you can use in your own projects.',
    category: 'Group Practice',
    dateTime: demoDate(3, 17),
    durationMinutes: 75,
    maxParticipants: 5,
    difficulty: 'Beginner',
    meetingMode: 'Online',
    meetingDetails: 'Meeting link not added yet',
    hostId: 'p-priya',
    hostName: 'Priya Sharma',
    hostRole: 'Data Science & ML Undergraduate',
    createdAt: new Date().toISOString(),
    status: 'Scheduled',
  },
  {
    id: 'practice-demo-design',
    title: 'Figma design critique & redesign',
    skillId: 'sk-ui-ux',
    skillName: 'UI/UX Design',
    description: 'Bring a screen you are working on for a supportive peer critique. We will practice explaining design decisions and make one focused improvement together.',
    category: 'Peer Teaching',
    dateTime: demoDate(5, 16),
    durationMinutes: 45,
    maxParticipants: 4,
    difficulty: 'Intermediate',
    meetingMode: 'In Person',
    meetingDetails: 'Campus learning commons',
    hostId: 'p-marcus',
    hostName: 'Marcus Chen',
    hostRole: 'Product Design Senior',
    createdAt: new Date().toISOString(),
    status: 'Scheduled',
  },
  {
    id: 'practice-demo-hosted',
    title: 'Design a landing page in 30 minutes',
    skillId: 'sk-web-dev',
    skillName: 'Web Development',
    description: 'A friendly timed challenge: sketch a landing page, build the core layout, then share ideas and feedback.',
    category: 'Challenge-Based Practice',
    dateTime: demoDate(4, 19),
    durationMinutes: 60,
    maxParticipants: 3,
    difficulty: 'Beginner',
    meetingMode: 'Online',
    meetingDetails: 'Meeting link not added yet',
    hostId: 'user-demo-self',
    hostName: 'Jordan Taylor',
    hostRole: 'Junior CS Student · Demo Account',
    createdAt: new Date().toISOString(),
    status: 'Scheduled',
  },
];

export const createInitialPracticeData = (): PracticeData => ({
  sessions: initialSessions.map((session) => ({ ...session })),
  bookings: [
    {
      id: 'booking-demo-accepted',
      sessionId: 'practice-demo-react',
      participantId: 'user-demo-self',
      participantName: 'Jordan Taylor',
      participantEmail: 'jordan.taylor@demo.skillswap.edu',
      status: 'Accepted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'booking-demo-pending',
      sessionId: 'practice-demo-hosted',
      participantId: 'p-sofia',
      participantName: 'Sofia Rodriguez',
      participantEmail: 'sofia@example.edu',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  participants: [
    { id: 'participant-demo-alex', sessionId: 'practice-demo-react', userId: 'p-alex', name: 'Alex Morgan', role: 'Host', joinedAt: new Date().toISOString() },
    { id: 'participant-demo-jordan', sessionId: 'practice-demo-react', userId: 'user-demo-self', name: 'Jordan Taylor', role: 'Participant', joinedAt: new Date().toISOString() },
    { id: 'participant-demo-priya', sessionId: 'practice-demo-python', userId: 'p-priya', name: 'Priya Sharma', role: 'Host', joinedAt: new Date().toISOString() },
    { id: 'participant-demo-marcus', sessionId: 'practice-demo-design', userId: 'p-marcus', name: 'Marcus Chen', role: 'Host', joinedAt: new Date().toISOString() },
    { id: 'participant-demo-host', sessionId: 'practice-demo-hosted', userId: 'user-demo-self', name: 'Jordan Taylor', role: 'Host', joinedAt: new Date().toISOString() },
  ],
  messages: [],
  resources: [],
  challenges: [],
  feedback: [],
  activity: [],
});

const isPracticeData = (value: unknown): value is PracticeData => {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<PracticeData>;
  return ['sessions', 'bookings', 'participants', 'messages', 'resources', 'challenges', 'feedback', 'activity']
    .every((key) => Array.isArray(data[key as keyof PracticeData]));
};

export function loadPracticeData(): { data: PracticeData; error?: string } {
  try {
    const stored = window.localStorage.getItem(PRACTICE_STORAGE_KEY);
    if (!stored) return { data: createInitialPracticeData() };
    const parsed: unknown = JSON.parse(stored);
    if (!isPracticeData(parsed)) {
      return { data: createInitialPracticeData(), error: 'Saved practice data was invalid. A fresh demo workspace was loaded.' };
    }
    return { data: parsed };
  } catch {
    return { data: createInitialPracticeData(), error: 'Saved practice data could not be loaded. Check browser storage settings.' };
  }
}

export function savePracticeData(data: PracticeData): boolean {
  try {
    window.localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
