import { useEffect, useState } from 'react';
import {
  addManualActivity,
  loadManualActivityLog,
  selectActivitySummary,
  type ManualActivityEntry,
  type NewManualActivityEntry,
} from './activityStorage';

export function useManualActivityLog() {
  const [entries, setEntries] = useState<ManualActivityEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadEntries = async () => {
      try {
        const storedEntries = await loadManualActivityLog();

        if (mounted) {
          setEntries(storedEntries);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadEntries();

    return () => {
      mounted = false;
    };
  }, []);

  const saveEntry = async (entry: NewManualActivityEntry) => {
    setIsSaving(true);

    try {
      const nextEntries = await addManualActivity(entry);
      setEntries(nextEntries);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    entries,
    isLoading,
    isSaving,
    summary: selectActivitySummary(entries),
    saveEntry,
  };
}
