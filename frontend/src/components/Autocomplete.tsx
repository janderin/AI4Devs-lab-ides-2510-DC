import React, { useState, useEffect, useRef } from 'react';
import { searchAux, createAux } from '../api/candidates';

export default function Autocomplete({ value, onChange, type, allowCreate = false, placeholder = '' }: any) {
  const [input, setInput] = useState(value || '');
  const [options, setOptions] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { setInput(value || ''); }, [value]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (!input) return setOptions([]);
      searchAux(type, input).then(setOptions).catch(()=>{});
    }, 250);
    return () => clearTimeout(t);
  }, [input, type]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  function handleSelect(opt: any) {
    onChange(opt.name || opt);
    setInput(opt.name || opt);
    setOpen(false);
  }

  async function handleCreate() {
    if (!allowCreate || !input.trim()) return;
    const created = await createAux(type, input.trim());
    handleSelect(created);
  }

  const showCreate = allowCreate && input.trim() && !options.find((o: any) => o.name.toLowerCase() === input.trim().toLowerCase());

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <button type="button" className="btn secondary" onClick={() => setOpen((s) => !s)} style={{width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <span style={{textAlign:'left',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{input || placeholder}</span>
        <span style={{opacity:0.6}}>{open ? '▴' : '▾'}</span>
      </button>

      {open && (
        <div style={{position:'absolute',left:0,right:0,marginTop:8,background:'#fff',border:'1px solid var(--border)',borderRadius:6,zIndex:60,boxShadow:'0 6px 18px rgba(2,6,23,0.08)'}}>
          <div style={{padding:8,borderBottom:'1px solid var(--border)'}}>
            <input
              className="input"
              placeholder={placeholder}
              value={input}
              onChange={(e) => { setInput(e.target.value); }}
              autoFocus
            />
          </div>
          <div style={{maxHeight:220,overflow:'auto'}}>
            {options.length === 0 && !showCreate && (
              <div className="muted" style={{padding:10,textAlign:'center'}}>{'No hay resultados'}</div>
            )}
            {options.map((o:any) => (
              <div key={o.id} onMouseDown={() => handleSelect(o)} style={{padding:10,cursor:'pointer',borderBottom:'1px solid #f3f4f6'}}>
                {o.name}
              </div>
            ))}
            {showCreate && (
              <div style={{padding:8}}>
                <button type="button" className="btn" onMouseDown={handleCreate}>Crear "{input.trim()}"</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
