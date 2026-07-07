export type Role = 'citizen' | 'official';
export type PetitionStatus = 'active' | 'under_review' | 'closed';
export type PollStatus = 'active' | 'closed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  location: string;
  verified: boolean;
  officialId?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface OfficialResponse {
  officialId: string;
  officialName: string;
  message: string;
  statusUpdate?: string;
  timestamp: string;
}

export interface Petition {
  id: string;
  creatorId: string;
  creatorName: string;
  title: string;
  description: string;
  category: string;
  location: string;
  status: PetitionStatus;
  signatureGoal: number;
  signatureCount: number;
  responses: OfficialResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface PollOption {
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  title: string;
  description?: string;
  options: PollOption[];
  createdBy: string;
  creatorName: string;
  targetLocation: string;
  status: PollStatus;
  totalVotes: number;
  closesAt?: string;
  createdAt: string;
}

export interface Signature {
  id: string;
  petitionId: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface ReportOverview {
  totalPetitions: number;
  totalPolls: number;
  totalUsers: number;
  totalSignatures: number;
  totalVotes: number;
  activeEngagement: number;
  petitionStatusBreakdown: Record<string, number>;
  pollStatusBreakdown: Record<string, number>;
  categoryBreakdown: Record<string, number>;
}

export interface MyActivity {
  petitionsCreated: number;
  petitionsSigned: number;
  pollsCreated: number;
  pollsVoted: number;
}

export const CATEGORIES = [
  'Environment',
  'Infrastructure',
  'Education',
  'Public Safety',
  'Transportation',
  'Healthcare',
  'Housing',
];
