// Text bound to one date that saves itself: the daily note (WBS 3.5-3.7) and
// the answer to the daily question (5.4) both use this.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { formatTime } from './dates';
import { fontSize, palette, space } from './theme';
import { showToast } from './toast';

const SAVE_DELAY_MS = 600;

export type SaveStatus =
  | { kind: 'idle' | 'editing' | 'saving' | 'error' }
  | { kind: 'saved'; at: string };

export interface AutosaveStore {
  load: (dateKey: string) => Promise<string>;
  save: (dateKey: string, text: string) => Promise<void>;
  // Toast for a failed save whose day has already left the screen.
  failMessage: string;
  // Runs after each successful save.
  afterSave?: (dateKey: string) => void;
}

// Saves 600ms after typing stops, on blur, when the app leaves the foreground
// and when the date changes; there is no save button. `store` must be a
// constant defined outside the component, so the save logic keeps one identity.
export function useAutosave(dateKey: string, store: AutosaveStore) {
  // The text is tagged with its date: until the new day's text has loaded,
  // the box is empty and locked.
  const [dayText, setDayText] = useState<{ dateKey: string; text: string } | null>(null);
  const loaded = dayText?.dateKey === dateKey;
  const text = dayText?.dateKey === dateKey ? dayText.text : '';
  const [status, setStatus] = useState<SaveStatus>({ kind: 'idle' });
  // The unsaved edit remembers its own date, so switching days never mixes texts up.
  const pending = useRef<{ dateKey: string; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Only the latest save of the day on screen may change the status line.
  const shownDate = useRef<string | null>(null);
  const saveSeq = useRef(0);

  // Writes the unsaved edit, if any.
  const flush = useCallback(() => {
    if (timer.current != null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const edit = pending.current;
    if (edit == null) return;
    pending.current = null;
    const seq = ++saveSeq.current;
    const isLatestShown = () =>
      edit.dateKey === shownDate.current && seq === saveSeq.current && pending.current == null;
    if (isLatestShown()) setStatus({ kind: 'saving' });
    void store.save(edit.dateKey, edit.text).then(
      () => {
        if (isLatestShown()) setStatus({ kind: 'saved', at: formatTime(new Date()) });
        store.afterSave?.(edit.dateKey);
      },
      () => {
        if (edit.dateKey !== shownDate.current) {
          showToast(store.failMessage, 'long');
        } else if (isLatestShown()) {
          // Keep the text as unsaved so the next edit, blur or trip out of the
          // app saves it again.
          pending.current = edit;
          setStatus({ kind: 'error' });
        }
      }
    );
  }, [store]);

  useEffect(() => {
    let cancelled = false;
    shownDate.current = dateKey;
    void store.load(dateKey).then((saved) => {
      if (!cancelled) setDayText({ dateKey, text: saved });
    });
    return () => {
      cancelled = true;
      // This day is leaving the screen; its save result (if any) can no longer show here.
      shownDate.current = null;
      setStatus({ kind: 'idle' });
      flush();
    };
  }, [dateKey, store, flush]);

  // JS timers pause in the background, so save right away when leaving the app.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') flush();
    });
    return () => sub.remove();
  }, [flush]);

  const onChangeText = (newText: string) => {
    setDayText({ dateKey, text: newText });
    setStatus({ kind: 'editing' });
    pending.current = { dateKey, text: newText };
    if (timer.current != null) clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  };

  return { text, loaded, status, onChangeText, flush };
}

// The line above a text box: its label and the save status.
export function AutosaveHeader({ label, status }: { label: string; status: SaveStatus }) {
  return (
    <View style={styles.header}>
      <Text style={styles.label}>{label}</Text>
      <SaveStatusText status={status} />
    </View>
  );
}

function SaveStatusText({ status }: { status: SaveStatus }) {
  switch (status.kind) {
    case 'idle':
      return null;
    case 'editing':
      return <Text style={styles.status}>編輯中…</Text>;
    case 'saving':
      return <Text style={styles.status}>儲存中…</Text>;
    case 'saved':
      return <Text style={[styles.status, styles.statusSaved]}>{`✓ 已儲存 ${status.at}`}</Text>;
    case 'error':
      return <Text style={[styles.status, styles.statusError]}>儲存失敗</Text>;
  }
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginBottom: space.sm,
  },
  label: {
    fontSize: fontSize.label,
    color: palette.heading,
  },
  status: {
    flex: 1,
    fontSize: fontSize.small,
    color: palette.muted,
  },
  statusSaved: {
    color: palette.success,
  },
  statusError: {
    color: palette.danger,
    fontWeight: 'bold',
  },
});
