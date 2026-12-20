import { useEffect, useRef } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PrototypeProvider } from '../data/prototype';
import { StoreProvider } from '../data/store';
import { ToastProvider } from './toast';
import { DemoPanel } from './DemoPanel';
import { DemoProvider } from '../data/demo';
import Dashboard from '../pages/Dashboard';
import Courses from '../pages/Courses';
import CourseEditor from '../pages/CourseEditor';
import Published from '../pages/Published';
import CourseView from '../pages/CourseView';
import Schedule from '../pages/Schedule';
import Students from '../pages/Students';
import StudentDetail from '../pages/StudentDetail';
import Messages from '../pages/Messages';
import Analytics from '../pages/Analytics';
import Earnings from '../pages/Earnings';
import Settings from '../pages/Settings';
import Notifications from '../pages/Notifications';
import PageNotFound from '../pages/NotFound';
import { NotificationsProvider } from '../data/notifications';
import { useStartCourse } from '../pages/Dashboard';
import { TourProvider } from '../features/tour/TourProvider';

function NewCourse() {
  const start = useStartCourse();
  const done = useRef(false); // StrictMode runs effects twice in dev
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    start();
  }, [start]);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

/**
 * Routes follow the Figma flow (📱 Create & publish a course, 250:1945).
 * HashRouter so the static build works on GitHub Pages without rewrites.
 */
export default function App() {
  return (
    <PrototypeProvider>
      <DemoProvider>
      <StoreProvider>
        <HashRouter>
          <NotificationsProvider>
          <ToastProvider>
            <TourProvider>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/new" element={<NewCourse />} />
              <Route path="/courses/:id" element={<CourseView />} />
              {/* One scrolling page; the path only says which section to open first */}
              <Route path="/courses/:id/basic" element={<CourseEditor />} />
              <Route path="/courses/:id/details" element={<CourseEditor />} />
              <Route path="/courses/:id/sessions" element={<CourseEditor />} />
              <Route path="/courses/:id/preview" element={<CourseEditor />} />
              <Route path="/courses/:id/published" element={<Published />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/students" element={<Students />} />
              <Route path="/students/:id" element={<StudentDetail />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/earnings" element={<Earnings />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/dashboard" element={<Navigate to="/" replace />} />
              <Route path="*" element={<PageNotFound />} />
            </Routes>
            <DemoPanel />
            </TourProvider>
          </ToastProvider>
          </NotificationsProvider>
        </HashRouter>
      </StoreProvider>
      </DemoProvider>
    </PrototypeProvider>
  );
}
