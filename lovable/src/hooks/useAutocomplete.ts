import { useState, useCallback } from 'react';
import { AutocompleteOption } from '@/components/ui/autocomplete';

interface UseAutocompleteProps<T extends { id: string; name: string }> {
  fetchFn: (search?: string) => Promise<T[]>;
  createFn?: (name: string) => Promise<T>;
}

export function useAutocomplete<T extends { id: string; name: string }>({
  fetchFn,
  createFn,
}: UseAutocompleteProps<T>) {
  const [options, setOptions] = useState<AutocompleteOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const search = useCallback(async (searchTerm: string) => {
    setIsLoading(true);
    try {
      const results = await fetchFn(searchTerm);
      setOptions(results.map(r => ({ id: r.id, name: r.name })));
    } catch (error) {
      console.error('Error fetching autocomplete options:', error);
      setOptions([]);
    } finally {
      setIsLoading(false);
    }
  }, [fetchFn]);

  const create = useCallback(async (name: string): Promise<string | undefined> => {
    if (!createFn) return;
    
    setIsLoading(true);
    try {
      const created = await createFn(name);
      setOptions(prev => [...prev, { id: created.id, name: created.name }]);
      return created.id;
    } catch (error) {
      console.error('Error creating option:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [createFn]);

  return {
    options,
    search,
    create,
    isLoading,
  };
}
