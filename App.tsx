import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, BackHandler, Keyboard, StyleSheet, View } from 'react-native';
import { AboutView } from './src/AboutView';
import { ConceptView } from './src/ConceptView';
import { DayView } from './src/DayView';
import { effectiveTodayKey, fromKey, OVERVIEW_YEAR } from './src/dates';
import { ExportView } from './src/ExportView';
import { MenuPanel, preloadMenuIcons, type Page } from './src/Menu';
import { MonthView, type Month } from './src/MonthView';
import { ResourcesView } from './src/ResourcesView';
import { SafeAreaProvider, useInsets } from './src/safeArea';
import { palette } from './src/theme';
import { ToastHost } from './src/toast';
import { updateAllWidgets } from './src/widget';
import { YearView } from './src/YearView';

function monthOf(dateKey: string): Month {
  const d = fromKey(dateKey);
  return { year: d.getFullYear(), month: d.getMonth() };
}

// Back from at least this long in the background, the app opens on today's
// page again; shorter trips (a 傳送門 link, the share sheet) keep the screen.
const RESET_AFTER_MS = 5 * 60 * 1000;

// Keeps the content clear of the status bar (and the notch on iOS).
function Screen({ children }: { children: ReactNode }) {
  const insets = useInsets();
  return <View style={[styles.container, { paddingTop: insets.top }]}>{children}</View>;
}

export default function App() {
  const [today, setToday] = useState(effectiveTodayKey);
  const [view, setView] = useState<Page>('day');
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState<Month>(() => monthOf(today));
  const [year, setYear] = useState(() => monthOf(today).year);
  const [menuOpen, setMenuOpen] = useState(false);
  // The pages the year overview, resources, about, concept and export pages
  // were opened from, plus the year overview when a month is picked there,
  // latest last, for the back key.
  const [history, setHistory] = useState<Page[]>([]);
  // When the app last went to the background; null while it is in front.
  const backgroundAt = useRef<number | null>(null);

  useEffect(() => {
    void updateAllWidgets();
    preloadMenuIcons();
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        backgroundAt.current = Date.now();
      } else if (state === 'active') {
        const now = effectiveTodayKey();
        setToday(now);
        if (backgroundAt.current != null && Date.now() - backgroundAt.current >= RESET_AFTER_MS) {
          setView('day');
          setSelected(now);
          setMonth(monthOf(now));
          setYear(monthOf(now).year);
          setHistory([]);
          setMenuOpen(false);
        }
        backgroundAt.current = null;
        void updateAllWidgets();
      }
    });
    return () => sub.remove();
  }, []);

  const openMonth = () => {
    setMonth(monthOf(selected));
    setView('month');
  };

  // Year overview, resources, about, concept and export remember where they
  // were opened from; going to the day or month page starts over.
  const show = (next: Page) => {
    if (
      next === 'year' ||
      next === 'resources' ||
      next === 'about' ||
      next === 'concept' ||
      next === 'export'
    ) {
      const i = history.indexOf(next);
      setHistory(i >= 0 ? history.slice(0, i) : [...history, view]);
    } else {
      setHistory([]);
    }
    setView(next);
  };

  const goBack = () => {
    setView(history[history.length - 1] ?? 'day');
    setHistory(history.slice(0, -1));
  };

  const openMenu = () => {
    // The text box loses focus, which saves it.
    Keyboard.dismiss();
    setMenuOpen(true);
  };

  const selectFromMenu = (page: Page) => {
    setMenuOpen(false);
    if (page === 'day') {
      setSelected(today);
    } else if (page === view) {
      return;
    } else if (page === 'month') {
      setMonth(monthOf(selected));
    } else if (page === 'year') {
      setYear(view === 'month' ? month.year : fromKey(selected).getFullYear());
    }
    show(page);
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (menuOpen) {
        setMenuOpen(false);
        return true;
      }
      if (view === 'day') {
        openMonth();
        return true;
      }
      if (
        view === 'year' ||
        view === 'resources' ||
        view === 'about' ||
        view === 'concept' ||
        view === 'export' ||
        history.length > 0
      ) {
        goBack();
        return true;
      }
      // The month page leaves the app, as before, unless it came from the
      // year overview.
      return false;
    });
    return () => sub.remove();
    // openMonth only reads `selected`, goBack only `history`.
  }, [menuOpen, view, selected, history]);

  let page: ReactNode;
  switch (view) {
    case 'day':
      page = (
        <DayView
          dateKey={selected}
          today={today}
          onChangeDate={setSelected}
          onOpenMonth={openMonth}
          onOpenMenu={openMenu}
        />
      );
      break;
    case 'month':
      page = (
        <MonthView
          month={month}
          today={today}
          onChangeMonth={setMonth}
          onSelectDate={(key) => {
            setSelected(key);
            setView('day');
          }}
          onOpenMenu={openMenu}
        />
      );
      break;
    case 'year':
      page = (
        <YearView
          year={Math.max(year, OVERVIEW_YEAR)}
          onChangeYear={setYear}
          onSelectMonth={(m) => {
            setMonth(m);
            setHistory([...history, 'year']);
            setView('month');
          }}
          onOpenMenu={openMenu}
        />
      );
      break;
    case 'resources':
      page = <ResourcesView onOpenMenu={openMenu} />;
      break;
    case 'about':
      page = <AboutView onOpenMenu={openMenu} />;
      break;
    case 'concept':
      page = <ConceptView onOpenMenu={openMenu} />;
      break;
    case 'export':
      page = <ExportView today={today} onOpenMenu={openMenu} />;
      break;
  }

  return (
    <SafeAreaProvider>
      <Screen>
        {page}
        {menuOpen && (
          <MenuPanel current={view} onSelect={selectFromMenu} onClose={() => setMenuOpen(false)} />
        )}
        <StatusBar style="dark" />
      </Screen>
      <ToastHost />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
});
