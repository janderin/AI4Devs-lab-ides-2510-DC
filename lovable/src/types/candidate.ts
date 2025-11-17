// Candidate Types
export interface Candidate {
  id: string;
  name: string;
  surname: string;
  email: string;
  phone?: string;
  status_id: string;
  state_id?: string;
  source_id?: string;
  cv_file_path: string;
  deleted: boolean;
  created_at?: string;
  updated_at?: string;
  
  // Relations
  status?: Status;
  state?: State;
  source?: Source;
  work_experience?: WorkExperience[];
  knowledge?: Knowledge[];
  skills?: CandidateSkill[];
  achievements?: Achievement[];
}

export interface WorkExperience {
  id?: string;
  candidate_id?: string;
  company_id: string;
  position_id: string;
  start_date: string;
  end_date: string;
  company?: Company;
  position?: Position;
}

export interface Knowledge {
  id?: string;
  candidate_id?: string;
  school_id: string;
  degree_id: string;
  start_date: string;
  end_date: string;
  school?: School;
  degree?: Degree;
}

export interface CandidateSkill {
  id?: string;
  candidate_id?: string;
  skill_id: string;
  level: number;
  skill?: Skill;
}

export interface Achievement {
  id?: string;
  candidate_id?: string;
  company_id?: string;
  date: string;
  achievement: string;
  company?: Company;
}

// Master Tables
export interface Status {
  id: string;
  name: string;
}

export interface State {
  id: string;
  name: string;
  country_id: string;
  country?: Country;
}

export interface Country {
  id: string;
  name: string;
  code: string;
}

export interface Source {
  id: string;
  name: string;
}

export interface Company {
  id: string;
  name: string;
}

export interface Position {
  id: string;
  name: string;
}

export interface School {
  id: string;
  name: string;
}

export interface Degree {
  id: string;
  name: string;
}

export interface Skill {
  id: string;
  name: string;
}

// Form Data
export interface CandidateFormData {
  name?: string;
  surname?: string;
  email?: string;
  phone?: string;
  status_id?: string;
  state_id?: string;
  source_id?: string;
  cv_file?: File;
  work_experience: WorkExperience[];
  knowledge: Knowledge[];
  skills: CandidateSkill[];
  achievements: Achievement[];
}

// API Responses
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CandidateFilters {
  search?: string;
  status_id?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
