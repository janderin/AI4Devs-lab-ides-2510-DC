import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Candidate } from '@/types/candidate';
import { es } from '@/i18n/es';

interface DeleteCandidateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidate: Candidate;
  onConfirm: () => void;
}

export function DeleteCandidateDialog({
  open,
  onOpenChange,
  candidate,
  onConfirm,
}: DeleteCandidateDialogProps) {
  const [confirmText, setConfirmText] = useState('');

  const isConfirmed = confirmText.toLowerCase() === 'eliminar';

  const handleConfirm = () => {
    if (isConfirmed) {
      onConfirm();
      setConfirmText('');
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{es.candidates.deleteCandidate}</AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            <p>{es.candidates.confirmDelete}</p>
            <div className="rounded-md bg-muted p-4">
              <p className="font-semibold">
                {candidate.name} {candidate.surname}
              </p>
              <p className="text-sm text-muted-foreground">{candidate.email}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-delete">{es.candidates.typeDeleteToConfirm}</Label>
              <Input
                id="confirm-delete"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="eliminar"
              />
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setConfirmText('')}>
            {es.common.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={!isConfirmed}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {es.common.delete}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
