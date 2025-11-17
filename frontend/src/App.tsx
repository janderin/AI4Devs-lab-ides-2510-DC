import React from 'react';
import './App.css';
import './lovable.css';
import CandidateList from './components/CandidateList';
import { Routes, Route, Link } from 'react-router-dom';
import CandidateForm from './components/CandidateForm';
import { useTranslation } from './i18n';

function App() {
  const { t } = useTranslation();
  return (
    <div className="App">
      <header style={{ padding: 12, borderBottom: '1px solid #ddd' }}>
        <nav>
          <Link to="/">{t('title')}</Link>
        </nav>
      </header>
      <main style={{ padding: 20 }}>
        <Routes>
          <Route path="/" element={<CandidateList />} />
          <Route path="/candidates/new" element={<CandidateForm onSaved={undefined} onClose={undefined} />} />
          <Route path="/candidates/:id/edit" element={<CandidateForm onSaved={undefined} onClose={undefined} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
