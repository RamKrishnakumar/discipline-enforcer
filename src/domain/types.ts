export type BlockState =
  | 'UPCOMING'
  | 'ACTIVE_UNSTARTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'MISSED'
  | 'OVERRUN_VIOLATION';

export type Frequency = 'DAILY' | 'EVERY_N_DAYS';

export interface TimeBlock {
  id: string;
  templateId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  date: string;
  state: BlockState;
  startedAt?: Date;
  completedAt?: Date;
  proofOfWork?: string;
  confirmationAt?: Date;
  escalationCount: number;
  requiresProofOfWork: boolean;
  requiresConfirmation: boolean;
  confirmationLabel?: string;
  isHardStop: boolean;
  hardStopMinutes?: number;
  priority: number;
  streakTaskKey?: string;
  gateKeepers: string[];
  rotationProjects: string[];
  frequency: Frequency;
  frequencyDays?: number;
}

export interface NotificationPayload {
  title: string;
  message: string;
  priority: 'default' | 'high' | 'urgent';
  tags?: string[];
  sound?: string;
}

export interface NotificationChannel {
  name: string;
  send(payload: NotificationPayload): Promise<boolean>;
  isConfigured(): boolean;
}

export interface StreakInfo {
  taskKey: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate?: string;
}
