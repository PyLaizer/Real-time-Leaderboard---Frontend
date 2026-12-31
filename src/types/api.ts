// Shared Enums (matching docs/FRONTEND_HANDOFF.md)
export type Role = "USER" | "ADMIN";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type LeaderboardPeriod = "all_time" | "daily" | "weekly" | "monthly";
export type LeaderboardScope = "global" | "topic";

// Global Error Payload (HttpExceptionFilter)
export interface ErrorResponsePayload {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

// 4.1 Health
export interface HealthCheckResponseDto {
  status: "ok" | "degraded";
  timestamp: string;
  uptime: number;
  services: {
    database: "up" | "down";
    redis: "up" | "down";
  };
}

// 4.2 Auth
export interface AuthUser {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: Role;
  createdAt: string;
}

export interface AuthTokensResponseDto {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: string;
  user: AuthUser;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  displayName?: string;
}

export interface LoginDto {
  identifier: string;
  password: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

// 4.3 Users
export interface PrivateUserProfileDto {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileDto {
  username?: string;
  displayName?: string;
}

export interface PublicUserProfileDto {
  id: string;
  username: string;
  displayName: string;
  createdAt: string;
}

// 4.4 Topics & Quizzes
export interface TopicResponseDto {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  quizCount: number;
}

export interface CreateTopicDto {
  slug: string;
  name: string;
  description?: string;
}

export interface QuizTopicSummaryDto {
  id: string;
  slug: string;
  name: string;
}

export interface QuizSummaryDto {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  difficulty: Difficulty;
  timeLimitSeconds: number;
  isPublished: boolean;
  questionCount: number;
  topic: QuizTopicSummaryDto;
  createdAt: string;
}

export interface QuizQuestionDto {
  id: string;
  prompt: string;
  codeSnippet: string | null;
  options: string[];
  points: number;
  orderIndex: number;
}

export interface AdminQuizQuestionDto extends QuizQuestionDto {
  correctOptionIndex: number;
}

export interface QuizDetailDto extends QuizSummaryDto {
  questions: QuizQuestionDto[];
}

export interface AdminQuizDetailDto extends QuizSummaryDto {
  questions: AdminQuizQuestionDto[];
}

export type AdminQuizStatus = "all" | "published" | "draft";

export interface ListQuizzesQueryDto {
  topic?: string;
  difficulty?: Difficulty;
  page?: number;
  limit?: number;
}

export interface ListAdminQuizzesQueryDto extends ListQuizzesQueryDto {
  status?: AdminQuizStatus;
}

export interface UpdateQuizDto {
  title?: string;
  description?: string | null;
  difficulty?: Difficulty;
  timeLimitSeconds?: number;
  isPublished?: boolean;
}

export interface PaginatedQuizzesResponseDto {
  items: QuizSummaryDto[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateQuestionDto {
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctOptionIndex: number;
  points?: number;
}

export interface CreateQuizDto {
  topicSlug: string;
  slug: string;
  title: string;
  description?: string;
  difficulty: Difficulty;
  timeLimitSeconds: number;
  isPublished?: boolean;
  questions: CreateQuestionDto[];
}

// 4.5 Scores
export interface SubmitAttemptAnswerDto {
  questionId: string;
  selectedOptionIndex: number;
}

export interface SubmitAttemptDto {
  answers: SubmitAttemptAnswerDto[];
  completionTimeMs: number;
}

export interface AttemptResultDto {
  submissionId: string;
  quizSlug: string;
  topicSlug: string;
  score: number;
  baseScore: number;
  speedBonus: number;
  previousBestScore: number;
  scoreDelta: number;
  isNewPersonalBest: boolean;
  correctCount: number;
  totalQuestions: number;
  completionTimeMs: number;
  submittedAt: string;
}

export interface ScoreHistoryQueryDto {
  topic?: string;
  page?: number;
  limit?: number;
}

export interface ScoreHistoryItemDto {
  id: string;
  score: number;
  baseScore: number;
  speedBonus: number;
  scoreDelta: number;
  correctCount: number;
  totalQuestions: number;
  completionTimeMs: number;
  submittedAt: string;
  quiz: {
    slug: string;
    title: string;
    difficulty: Difficulty;
  };
  topic: {
    slug: string;
    name: string;
  };
}

export interface PaginatedScoreHistoryDto {
  items: ScoreHistoryItemDto[];
  total: number;
  page: number;
  limit: number;
}

// 4.6 Leaderboards
export interface LeaderboardEntryDto {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  score: number;
  isCurrentUser?: boolean;
}

export interface LeaderboardQueryDto {
  period?: LeaderboardPeriod;
  date?: string;
  page?: number;
  limit?: number;
}

export interface LeaderboardPageResponseDto {
  scope: LeaderboardScope;
  topicSlug: string | null;
  period: LeaderboardPeriod;
  leaderboardKey: string;
  totalPlayers: number;
  page: number;
  limit: number;
  entries: LeaderboardEntryDto[];
}

export interface MyRankQueryDto {
  period?: LeaderboardPeriod;
  date?: string;
  topic?: string;
  radius?: number;
}

export interface LeaderboardUserSummaryDto {
  id: string;
  username: string;
  displayName: string;
}

export interface UserRankResponseDto {
  scope: LeaderboardScope;
  topicSlug: string | null;
  period: LeaderboardPeriod;
  leaderboardKey: string;
  user: LeaderboardUserSummaryDto;
  ranked: boolean;
  rank: number | null;
  score: number | null;
  percentile: number | null;
  totalPlayers: number;
}

export interface MyRankResponseDto extends UserRankResponseDto {
  nearby: LeaderboardEntryDto[];
}

export interface UserRankQueryDto {
  period?: LeaderboardPeriod;
  date?: string;
  topic?: string;
}

// 4.7 Reports & Analytics
export interface DateRangeQueryDto {
  from?: string;
  to?: string;
}

export interface TopPlayersReportQueryDto extends DateRangeQueryDto {
  topic?: string;
  limit?: number;
  format?: "json" | "csv";
}

export interface TopPlayerReportEntryDto {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  totalPointsGained: number;
  attemptsCount: number;
  averageScore: number;
  averageAccuracy: number;
  bestScore: number;
  lastSubmittedAt: string;
}

export interface TopPlayersReportResponseDto {
  from: string;
  to: string;
  topicSlug: string | null;
  limit: number;
  entries: TopPlayerReportEntryDto[];
}

export interface TopicSummaryTopPlayerDto {
  userId: string;
  username: string;
  displayName: string;
  totalPointsGained: number;
}

export interface TopicSummaryItemDto {
  topicId: string;
  topicSlug: string;
  topicName: string;
  attemptsCount: number;
  uniquePlayersCount: number;
  totalPointsAwarded: number;
  averageScore: number;
  topPlayer: TopicSummaryTopPlayerDto | null;
}

export interface TopicsSummaryReportResponseDto {
  from: string;
  to: string;
  topics: TopicSummaryItemDto[];
}

export interface PlayerTopicBreakdownDto {
  topicId: string;
  topicSlug: string;
  topicName: string;
  totalPointsEarned: number;
  attemptsCount: number;
  averageScore: number;
  bestScore: number;
  accuracyPercent: number;
}

export interface PlayerStatsResponseDto {
  user: LeaderboardUserSummaryDto;
  totalPointsEarned: number;
  quizzesCompleted: number;
  totalAttempts: number;
  overallAccuracyPercent: number;
  averageScore: number;
  averageCompletionTimeMs: number;
  personalBestScore: number;
  topicBreakdown: PlayerTopicBreakdownDto[];
}
