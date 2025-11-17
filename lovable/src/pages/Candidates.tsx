import { useState } from 'react';
import { CandidateList } from '@/components/candidates/CandidateList';
import { CandidateForm } from '@/components/candidates/CandidateForm';
import { Candidate } from '@/types/candidate';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

type View = 'list' | 'add' | 'edit';

export default function Candidates() {
  const [view, setView] = useState<View>('list');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | undefined>();

  const handleAdd = () => {
    setSelectedCandidate(undefined);
    setView('add');
  };

  const handleEdit = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setView('edit');
  };

  const handleSuccess = () => {
    setView('list');
    setSelectedCandidate(undefined);
  };

  const handleCancel = () => {
    setView('list');
    setSelectedCandidate(undefined);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {view !== 'list' && (
          <Button
            variant="ghost"
            onClick={handleCancel}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver al listado
          </Button>
        )}

        {view === 'list' && (
          <CandidateList onAdd={handleAdd} onEdit={handleEdit} />
        )}

        {(view === 'add' || view === 'edit') && (
          <CandidateForm
            candidate={selectedCandidate}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        )}
      </div>
    </div>
  );
}
