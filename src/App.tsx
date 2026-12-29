import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { SubjectPage } from './pages/SubjectPage';
import { CategoryPage } from './pages/CategoryPage';
import { TopicPage } from './pages/TopicPage';

function NotFoundPage() {
  return (
    <div className="container not-found">
      <h1 className="not-found-title">Page not found</h1>
      <p className="page-description" style={{ margin: '0 auto' }}>
        This path does not match any subject, chapter, or topic.
      </p>
      <Link to="/" className="not-found-link">
        <ArrowLeft size={16} /> Back to Library
      </Link>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/subjects/:subjectId" element={<SubjectPage />} />
          <Route path="/subjects/:subjectId/:categoryId" element={<CategoryPage />} />
          <Route path="/subjects/:subjectId/:categoryId/:topicId" element={<TopicPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
