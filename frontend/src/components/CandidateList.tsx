import React, { useEffect, useState, useCallback } from 'react';
import { getCandidates, deleteCandidate, getStatuses } from '../api/candidates';
import CandidateForm from './CandidateForm';
import ConfirmModal from './ConfirmModal';

export default function CandidateList() {
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [statuses, setStatuses] = useState<any[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<number | null>(null);
  const [confirmInput, setConfirmInput] = useState('');

  const load = useCallback(async () => {
    const res = await getCandidates({ page, pageSize: 10 });
    setItems(res.items);
    setTotal(res.total);
  }, [page]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => { getStatuses().then(setStatuses).catch(()=>{}); }, []);

  function openNew() { setEditId(null); setShowForm(true); }
  function openEdit(id: number) { setEditId(id); setShowForm(true); }

  function requestDelete(id: number) {
    setConfirmTarget(id);
    setConfirmInput('');
    setConfirmOpen(true);
  }

  async function doDelete() {
    if (!confirmTarget) return;
    await deleteCandidate(confirmTarget);
    setConfirmOpen(false);
    setConfirmTarget(null);
    setConfirmInput('');
    load();
  }

  function onSaved() { setShowForm(false); load(); }

  return (
    <div className="lovable-container">
      <div className="card">
        <div className="card-header">
          <div className="title">Candidatos</div>
          <div className="toolbar">
            <button className="btn secondary" onClick={openNew}>Nuevo candidato</button>
          </div>
        </div>
        <div className="card-content">
          <div style={{display:'flex',gap:12,marginBottom:12}}>
            <input className="search-input" placeholder="Buscar por nombre, apellidos o email" value={''} onChange={()=>{}} />
            <select className="input" style={{width:180}} onChange={()=>{}}>
              <option value="">Todos los estados</option>
              {statuses.map(s=> (<option key={s.id} value={s.id}>{s.name}</option>))}
            </select>
          </div>

          <div className="rounded-md">
            <table className="table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Apellidos</th>
                  <th>Email</th>
                  <th>Estado</th>
                  <th style={{textAlign:'right'}}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.length===0 ? (
                  <tr><td colSpan={5} style={{textAlign:'center',padding:24}} className="muted">No hay candidatos</td></tr>
                ) : items.map((c)=> (
                  <tr key={c.id}>
                    <td style={{fontWeight:600}}>{c.name}</td>
                    <td>{c.surname}</td>
                    <td>{c.email}</td>
                    <td><span className="badge">{c.status?.name}</span></td>
                    <td style={{textAlign:'right'}}>
                      <div style={{display:'flex',gap:8,justifyContent:'flex-end'}}>
                        <button className="btn ghost" onClick={()=>openEdit(c.id)}>Editar</button>
                        <button className="btn ghost" onClick={()=>requestDelete(c.id)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button className="btn ghost" disabled={page<=1} onClick={()=>setPage(page-1)}>Anterior</button>
            <div className="muted">Página {page} / {Math.max(1, Math.ceil((total||0)/10))}</div>
            <button className="btn ghost" disabled={items.length===0} onClick={()=>setPage(page+1)}>Siguiente</button>
          </div>
        </div>
      </div>

      {showForm && <div className="modal"><CandidateForm id={editId} onClose={()=>setShowForm(false)} onSaved={onSaved} statuses={statuses} /></div>}

      <ConfirmModal
        open={confirmOpen}
        title="Confirmar eliminación"
        description="Para confirmar la eliminación, escribe 'eliminar' en el campo y pulsa Eliminar."
        value={confirmInput}
        onChange={setConfirmInput}
        onCancel={() => { setConfirmOpen(false); setConfirmTarget(null); setConfirmInput(''); }}
        onConfirm={doDelete}
      />
    </div>
  );
}
