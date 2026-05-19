import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { BookOpen, PlusCircle, List } from 'lucide-react';
import LessonPlanForm from './pages/LessonPlanForm';
import LessonPlanList from './pages/LessonPlanList';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-brand-light font-sans">
        <Toaster position="top-right" />

        <header className="bg-brand-red text-white shadow-md">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen size={28} />
              <h1 className="text-2xl font-bold tracking-wide">EduPlan AI</h1>
            </div>
            
            <nav className="flex gap-4">
              <Link to="/" className="flex items-center gap-1 hover:text-red-200 transition">
                <List size={20} />
                <span>Planos de Aula</span>
              </Link>
              <Link to="/novo" className="flex items-center gap-1 bg-white text-brand-red px-4 py-2 rounded-md font-semibold hover:bg-gray-100 transition shadow-sm">
                <PlusCircle size={20} />
                <span>Novo Plano</span>
              </Link>
            </nav>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[60vh]">
            <Routes>
              <Route path="/" element={<LessonPlanList />} />
              <Route path="/novo" element={<LessonPlanForm />} />
              <Route path="/editar/:id" element={<LessonPlanForm />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
