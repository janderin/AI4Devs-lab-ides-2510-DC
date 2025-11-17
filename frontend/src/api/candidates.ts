const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:3010/api';

export async function getCandidates({ page = 1, pageSize = 10, q = '', status = '' } = {}) {
  const params = new URLSearchParams();
  params.append('page', String(page));
  params.append('pageSize', String(pageSize));
  if (q) params.append('q', q);
  if (status) params.append('status', status);
  const res = await fetch(`${API_BASE}/candidates?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

export async function getCandidate(id: number) {
  const res = await fetch(`${API_BASE}/candidates/${id}`);
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

export async function createCandidate(formData: FormData) {
  const res = await fetch(`${API_BASE}/candidates`, { method: 'POST', body: formData });
  if (!res.ok) throw new Error('Create failed');
  return res.json();
}

export async function updateCandidate(id: number, formData: FormData) {
  const res = await fetch(`${API_BASE}/candidates/${id}`, { method: 'PUT', body: formData });
  if (!res.ok) throw new Error('Update failed');
  return res.json();
}

export async function deleteCandidate(id: number) {
  const res = await fetch(`${API_BASE}/candidates/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) throw new Error('Delete failed');
  return true;
}

export async function getStatuses() {
  const res = await fetch(`${API_BASE}/aux/statuses`);
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function searchAux(type: string, q = '') {
  const params = new URLSearchParams();
  if (q) params.append('q', q);
  const res = await fetch(`${API_BASE}/aux/${type}?${params.toString()}`);
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function createAux(type: string, name: string) {
  const res = await fetch(`${API_BASE}/aux/${type}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}
