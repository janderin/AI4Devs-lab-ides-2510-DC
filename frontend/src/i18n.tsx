import React, { createContext, useContext } from 'react';

const dictionaries: any = {
  es: {
    title: 'ATS - Gestión de Candidatos',
    newCandidate: 'Nuevo Candidato',
    editCandidate: 'Editar Candidato',
    name: 'Nombre',
    surname: 'Apellidos',
    email: 'Email',
    phone: 'Teléfono',
    status: 'Estado',
    cv: 'CV (pdf/docx, max 5MB)'
  }
};

const LocaleContext = createContext({ lang: 'es', t: (k: string) => dictionaries['es'][k] || k });

export const I18nProvider = ({ children, lang = 'es' }: any) => {
  const t = (k: string) => dictionaries[lang]?.[k] || k;
  return <LocaleContext.Provider value={{ lang, t }}>{children}</LocaleContext.Provider>;
};

export const useTranslation = () => useContext(LocaleContext) as { lang: string; t: (k: string)=>string };
