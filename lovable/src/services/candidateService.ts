import { 
  Candidate, 
  CandidateFormData, 
  CandidateFilters, 
  PaginatedResponse,
  Status,
  State,
  Source,
  Company,
  Position,
  School,
  Degree,
  Skill
} from '@/types/candidate';

// Configure your API base URL here
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

class CandidateService {
  private async fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Candidates CRUD
  async getCandidates(filters: CandidateFilters = {}): Promise<PaginatedResponse<Candidate>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });

    return this.fetchAPI<PaginatedResponse<Candidate>>(`/candidates?${params}`);
  }

  async getCandidateById(id: string): Promise<Candidate> {
    return this.fetchAPI<Candidate>(`/candidates/${id}`);
  }

  async createCandidate(data: CandidateFormData): Promise<Candidate> {
    const formData = new FormData();
    
    // Append basic fields
    formData.append('name', data.name);
    formData.append('surname', data.surname);
    formData.append('email', data.email);
    if (data.phone) formData.append('phone', data.phone);
    formData.append('status_id', data.status_id);
    if (data.state_id) formData.append('state_id', data.state_id);
    if (data.source_id) formData.append('source_id', data.source_id);
    
    // Append CV file
    if (data.cv_file) {
      formData.append('cv', data.cv_file);
    }

    // Append nested data as JSON
    formData.append('work_experience', JSON.stringify(data.work_experience));
    formData.append('knowledge', JSON.stringify(data.knowledge));
    formData.append('skills', JSON.stringify(data.skills));
    formData.append('achievements', JSON.stringify(data.achievements));

    const response = await fetch(`${API_BASE_URL}/candidates`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async updateCandidate(id: string, data: CandidateFormData): Promise<Candidate> {
    const formData = new FormData();
    
    formData.append('name', data.name);
    formData.append('surname', data.surname);
    formData.append('email', data.email);
    if (data.phone) formData.append('phone', data.phone);
    formData.append('status_id', data.status_id);
    if (data.state_id) formData.append('state_id', data.state_id);
    if (data.source_id) formData.append('source_id', data.source_id);
    
    if (data.cv_file) {
      formData.append('cv', data.cv_file);
    }

    formData.append('work_experience', JSON.stringify(data.work_experience));
    formData.append('knowledge', JSON.stringify(data.knowledge));
    formData.append('skills', JSON.stringify(data.skills));
    formData.append('achievements', JSON.stringify(data.achievements));

    const response = await fetch(`${API_BASE_URL}/candidates/${id}`, {
      method: 'PUT',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async deleteCandidate(id: string): Promise<void> {
    await this.fetchAPI(`/candidates/${id}`, { method: 'DELETE' });
  }

  // Master tables autocomplete
  async getStatuses(): Promise<Status[]> {
    return this.fetchAPI<Status[]>('/statuses');
  }

  async getStates(search?: string): Promise<State[]> {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.fetchAPI<State[]>(`/states${params}`);
  }

  async getSources(search?: string): Promise<Source[]> {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.fetchAPI<Source[]>(`/sources${params}`);
  }

  async getCompanies(search?: string): Promise<Company[]> {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.fetchAPI<Company[]>(`/companies${params}`);
  }

  async getPositions(search?: string): Promise<Position[]> {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.fetchAPI<Position[]>(`/positions${params}`);
  }

  async getSchools(search?: string): Promise<School[]> {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.fetchAPI<School[]>(`/schools${params}`);
  }

  async getDegrees(search?: string): Promise<Degree[]> {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.fetchAPI<Degree[]>(`/degrees${params}`);
  }

  async getSkills(search?: string): Promise<Skill[]> {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.fetchAPI<Skill[]>(`/skills${params}`);
  }
}

export const candidateService = new CandidateService();
