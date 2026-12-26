export type JobOfferStatus = 'pending' | 'analyzing' | 'completed' | 'failed';

export interface JobOffer {
  _id: string;
  companyName: string;
  position: string;
  salary?: number;
  currency?: string;
  description: string;
  employmentType?: string;
  sourceUrl?: string;
  userId?: string;
  status: JobOfferStatus;
  analysis?: JobAnalysis;
  createdAt?: string;
  updatedAt?: string;
}

export interface JobOfferInput {
  companyName: string;
  position: string;
  description: string;
  salary?: number;
  currency?: string;
  employmentType?: string;
  sourceUrl?: string;
}

export interface JobAnalysis {
  summary: string;
  responsibilities: string[];
  requirements: string[];
  risks: string[];
  recommendations: string[];
  score: number;
}

export type UserRole = 'user' | 'admin';

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: PublicUser;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
