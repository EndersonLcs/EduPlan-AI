import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, Book, Tag, Trash2, PlusCircle, Eye, Edit, Filter, ChevronLeft, ChevronRight, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function LessonPlanList() {
  const [plans, setPlans] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Estados dos Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [disciplinaFilter, setDisciplinaFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [sortOption, setSortOption] = useState('createdAt-desc');

  const loadPlans = async (pageToLoad = 1) => {
    try {
      setLoading(true);
      const [sortBy, order] = sortOption.split('-');
      
      const response = await api.get('/lesson-plans', {
        params: {
          search: searchTerm,
          disciplina: disciplinaFilter,
          tag: tagFilter,
          sortBy,
          order,
          page: pageToLoad,
          limit: 5
        }
      });
      
      setPlans(response.data.data);
      setMeta(response.data.meta);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao carregar os planos de aula.');
    } finally {
      setLoading(false);
    }
  };

  // Recarrega sempre que um filtro ou a ordenação mudar
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadPlans(1); // Volta pra página 1 ao filtrar
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, disciplinaFilter, tagFilter, sortOption]);

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este plano?')) return;
    try {
      await api.delete(`/lesson-plans/${id}`);
      toast.success('Plano excluído!');
      loadPlans(meta.page);
    } catch (error) {
      console.error("Erro ao deletar:", error);
      toast.error('Erro ao excluir.');
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-[60vh] relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Meus Planos de Aula</h2>
        
        {/* Busca Principal */}
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por título..."
            className="w-full md:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red outline-none shadow-sm"
          />
        </div>
      </div>

      {/* BARRA DE FILTROS AVANÇADOS */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 text-gray-500 font-medium">
          <Filter size={18} /> Filtros:
        </div>
        
        <input
          type="text"
          value={disciplinaFilter}
          onChange={(e) => setDisciplinaFilter(e.target.value)}
          placeholder="Disciplina..."
          className="border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-brand-red outline-none text-sm"
        />

        <input
          type="text"
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          placeholder="Tag específica..."
          className="border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-brand-red outline-none text-sm"
        />

        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-gray-500">Ordenar por:</span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-brand-red outline-none text-sm bg-white"
          >
            <option value="createdAt-desc">Mais recentes</option>
            <option value="createdAt-asc">Mais antigos</option>
            <option value="titulo-asc">Título (A-Z)</option>
            <option value="titulo-desc">Título (Z-A)</option>
          </select>
        </div>
      </div>

      {/* LISTAGEM */}
      {loading && plans.length === 0 ? (
        <div className="text-center text-gray-500 py-12">Carregando planos...</div>
      ) : plans.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
          <Book className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="text-gray-500 mb-4">Nenhum plano encontrado com estes filtros.</p>
          <Link to="/novo" className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition shadow-sm">
            <PlusCircle size={20} /> Criar Novo Plano
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 mb-6">
          {plans.map((plan) => (
            <div key={plan.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex justify-between items-start">
              <div className="space-y-3 flex-1">
                <div>
                  <h3 className="text-xl font-bold text-brand-red">{plan.titulo}</h3>
                  <p className="text-gray-600 font-medium text-sm flex items-center gap-1 mt-1">
                    <Book size={16} /> {plan.disciplina}
                  </p>
                </div>
                <p className="text-gray-700 text-sm line-clamp-2 max-w-3xl">{plan.ementa}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="flex items-center gap-1 text-xs font-semibold bg-red-50 text-brand-red px-2 py-1 rounded-md border border-red-100">
                    <Calendar size={14} />
                    {new Date(plan.dataPrevista).toLocaleDateString('pt-BR')}
                  </span>
                  {plan.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="flex items-center gap-1 text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-md border border-gray-200">
                      <Tag size={12} /> {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 ml-4">
                <button onClick={() => setSelectedPlan(plan)} className="text-gray-400 hover:text-blue-600 transition p-2 bg-gray-50 rounded-lg hover:bg-blue-50">
                  <Eye size={20} />
                </button>
                <Link to={`/editar/${plan.id}`} className="text-gray-400 hover:text-green-600 transition p-2 bg-gray-50 rounded-lg hover:bg-green-50">
                  <Edit size={20} />
                </Link>
                <button onClick={() => handleDelete(plan.id)} className="text-gray-400 hover:text-red-600 transition p-2 bg-gray-50 rounded-lg hover:bg-red-50">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PAGINAÇÃO */}
      {meta.totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8 bg-white p-3 rounded-xl border border-gray-200 shadow-sm w-fit mx-auto">
          <button
            onClick={() => loadPlans(meta.page - 1)}
            disabled={meta.page === 1}
            className="p-1 rounded-md text-gray-600 hover:bg-red-50 hover:text-brand-red disabled:opacity-30 transition"
          >
            <ChevronLeft size={24} />
          </button>
          
          <span className="text-sm font-medium text-gray-600">
            Página <strong className="text-brand-red">{meta.page}</strong> de {meta.totalPages}
          </span>

          <button
            onClick={() => loadPlans(meta.page + 1)}
            disabled={meta.page === meta.totalPages}
            className="p-1 rounded-md text-gray-600 hover:bg-red-50 hover:text-brand-red disabled:opacity-30 transition"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}

      {/* MODAL DE DETALHES (Mantido exatamente como fizemos antes) */}
      {selectedPlan && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative">
            
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-start z-10">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{selectedPlan.titulo || 'Sem título'}</h2>
                <p className="text-brand-red font-medium mt-1 flex items-center gap-2">
                  <Book size={16} /> {selectedPlan.disciplina || 'Sem disciplina'}
                </p>
              </div>
              <button
                onClick={() => setSelectedPlan(null)}
                className="p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-full transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Data com verificação de segurança */}
              <div className="flex gap-2 mb-4">
                <span className="bg-red-50 text-brand-red px-3 py-1 rounded-md text-sm font-semibold border border-red-100">
                  Data: {selectedPlan.dataPrevista ? new Date(selectedPlan.dataPrevista).toLocaleDateString('pt-BR') : 'Não informada'}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Objetivo</h4>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-100 leading-relaxed">{selectedPlan.objetivo || 'Nenhum objetivo definido.'}</p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Ementa / Resumo</h4>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-100 leading-relaxed">{selectedPlan.ementa || 'Nenhuma ementa disponível.'}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Conteúdos</h4>
                  {/* Verificação se conteudos existe e é um array */}
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    {Array.isArray(selectedPlan.conteudos) && selectedPlan.conteudos.length > 0
                      ? selectedPlan.conteudos.map((item, i) => <li key={i}>{item}</li>)
                      : <li className="text-gray-400 italic">Nenhum conteúdo</li>
                    }
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Recursos de Apoio</h4>
                  {/* Verificação se recursosApoio existe e é um array */}
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    {Array.isArray(selectedPlan.recursosApoio) && selectedPlan.recursosApoio.length > 0
                      ? selectedPlan.recursosApoio.map((item, i) => <li key={i}>{item}</li>)
                      : <li className="text-gray-400 italic">Nenhum recurso</li>
                    }
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(selectedPlan.tags) && selectedPlan.tags.length > 0
                    ? selectedPlan.tags.map((tag, index) => (
                        <span key={index} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-md text-sm border border-gray-200">
                          #{tag}
                        </span>
                      ))
                    : <span className="text-gray-400 italic">Sem tags</span>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
