import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ShowcaseProvider } from './context/ShowcaseContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { GroupsPage } from './pages/GroupsPage.jsx';
import { StudentsPage } from './pages/StudentsPage.jsx';
import { StudentDetailPage } from './pages/StudentDetailPage.jsx';
import { ProjectsPage } from './pages/ProjectsPage.jsx';
import { BestProjectsPage } from './pages/BestProjectsPage.jsx';
import { RandomBestPage } from './pages/RandomBestPage.jsx';
import { PresentationPage } from './pages/PresentationPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

function AppLayout() {
  const location = useLocation();
  const isPresentation = location.pathname === '/presentation';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {!isPresentation && <Navbar />}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/students/:id" element={<StudentDetailPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/best-projects" element={<BestProjectsPage />} />
          <Route path="/random" element={<RandomBestPage />} />
          <Route path="/presentation" element={<PresentationPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ShowcaseProvider>
        <AppLayout />
      </ShowcaseProvider>
    </BrowserRouter>
  );
}
