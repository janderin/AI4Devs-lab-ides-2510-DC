import React, { useEffect, useState, useCallback } from 'react';
import { createCandidate, updateCandidate, getCandidate } from '../api/candidates';
import Autocomplete from './Autocomplete';

export default function CandidateForm({ id, onClose, onSaved, statuses }: any) {
  const [form, setForm] = useState<any>({ name: '', surname: '', email: '', phone: '', statusId: '', workExperiences: [], knowledges: [], skills: [], achievements: [] });
  const [cvFile, setCvFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    const data = await getCandidate(id);
    setForm({ ...data, statusId: data.status?.id });
  }, [id]);

  useEffect(() => { load(); }, [load]);

  function updateField(k: string, v: any) { setForm((s: any) => ({ ...s, [k]: v })); }

  function addExperience() {
    setForm((s: any) => ({ ...s, workExperiences: [...(s.workExperiences||[]), { company: '', position: '', startDate: '', endDate: '' }] }));
  }

  function changeExperience(i: number, k: string, v: any) {
    const arr = [...form.workExperiences]; arr[i][k] = v; setForm({ ...form, workExperiences: arr });
  }

  function removeExperience(i: number) { const arr = [...form.workExperiences]; arr.splice(i,1); setForm({ ...form, workExperiences: arr }); }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('surname', form.surname);
    fd.append('email', form.email);
    fd.append('phone', form.phone || '');
    fd.append('statusId', String(form.statusId));
    if (cvFile) fd.append('cv', cvFile);
    fd.append('workExperiences', JSON.stringify(form.workExperiences || []));
    fd.append('knowledges', JSON.stringify(form.knowledges || []));
    fd.append('skills', JSON.stringify(form.skills || []));
    fd.append('achievements', JSON.stringify(form.achievements || []));

    try {
      if (id) await updateCandidate(id, fd);
      else await createCandidate(fd);
      alert('Guardado');
      onSaved && onSaved();
    } catch (err: any) {
      alert('Error: ' + (err.message || err));
    }
  }

  return (
    <div>
      <h3 style={{marginTop:0}}>{id ? 'Editar' : 'Nuevo'} Candidato</h3>
      <form onSubmit={submit}>
        <div className="card">
          <div className="card-content">
            <div className="form-grid">
              <div className="field">
                <label>Nombre*</label>
                <input className="input" value={form.name||''} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>updateField('name', e.target.value)} required />
              </div>
              <div className="field">
                <label>Apellidos*</label>
                <input className="input" value={form.surname||''} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>updateField('surname', e.target.value)} required />
              </div>
              <div className="field">
                <label>Email*</label>
                <input className="input" type="email" value={form.email||''} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>updateField('email', e.target.value)} required />
              </div>
              <div className="field">
                <label>Teléfono</label>
                <input className="input" value={form.phone||''} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>updateField('phone', e.target.value)} />
              </div>

              <div className="field">
                <label>Estado</label>
                <select className="input" value={form.statusId||''} onChange={(e)=>updateField('statusId', Number(e.target.value))}>
                  <option value="">--</option>
                  {statuses && statuses.map((s:any)=>(<option key={s.id} value={s.id}>{s.name}</option>))}
                </select>
              </div>

              <div className="field">
                <label>CV (pdf/docx, max 5MB)</label>
                <input className="input" type="file" accept=".pdf,.docx" onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setCvFile(e.target.files?.[0]||null)} />
              </div>
            </div>
          </div>
        </div>

        <div className="section" style={{marginTop:12}}>
          <h4>Experiencia</h4>
          <div style={{marginBottom:8}}>
            <button type="button" className="btn secondary" onClick={addExperience}>Añadir experiencia</button>
          </div>
          {(form.workExperiences||[]).map((we:any, i:number)=> (
            <div key={i} style={{ border: '1px solid var(--border)', padding:12, marginTop:8, borderRadius:6, background:'#fff' }}>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                <Autocomplete
                  value={we.company||''}
                  onChange={(v:any)=>changeExperience(i,'company', v)}
                  type="companies"
                  allowCreate
                  placeholder="Empresa"
                />
                <Autocomplete
                  value={we.position||''}
                  onChange={(v:any)=>changeExperience(i,'position', v)}
                  type="positions"
                  allowCreate
                  placeholder="Puesto"
                />
              </div>
              <div style={{display:'flex',gap:8,marginTop:8}}>
                <input className="input" type="date" value={we.startDate||''} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>changeExperience(i,'startDate', e.target.value)} />
                <input className="input" type="date" value={we.endDate||''} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>changeExperience(i,'endDate', e.target.value)} />
                <div style={{marginLeft:'auto'}}>
                  <button type="button" className="btn ghost" onClick={()=>removeExperience(i)}>Eliminar</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn">Guardar</button>
        </div>
      </form>
    </div>
  );
}
