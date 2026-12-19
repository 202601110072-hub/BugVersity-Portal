import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AppShell } from './components/AppShell';
import { HallTicketView } from './components/HallTicketView';
import { HomeView } from './components/HomeView';
import { NoticesView } from './components/NoticesView';
import { TimetableView } from './components/TimetableView';
import { usePortalStore } from './store/usePortalStore';

export default function App() {
  const currentView = usePortalStore((state) => state.currentView);

  return (
    <MotionConfig reducedMotion="user">
      <AppShell>
        <AnimatePresence mode="wait">
          {currentView === 'home' && <HomeView key="home" />}
          {currentView === 'timetable' && <TimetableView key="timetable" />}
          {currentView === 'notices' && <NoticesView key="notices" />}
          {currentView === 'hallticket' && <HallTicketView key="hallticket" />}
        </AnimatePresence>
      </AppShell>
    </MotionConfig>
  );
}
