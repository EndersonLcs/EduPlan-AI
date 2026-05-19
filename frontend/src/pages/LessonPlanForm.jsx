import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Sparkles, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function LessonPlanForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [isAILoading, setIsAILoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(isEditing);

  const [formData, setFormData] = useState({
    titulo: '',
    disciplina: '',
    dataPrevista: '',
    objetivo: '',
    ementa: '',
    conteudos: '',
    recursosApoio: '',
    tags: ''
  });

  // Busca os dados do plano se for modo edição
  useEffect(() => {
    if (isEditing) {
      const fetchPlan = async () => {
        try {
          const response = await api.get(`/lesson-plans/${id}`);
          const plan = response.data;

          // Preenche os campos (formatando datas e arrays)
          setFormData({
            titulo: plan.titulo || '',
            disciplina: plan.disciplina || '',
            dataPrevista: plan.dataPrevista ? new Date(plan.dataPrevista).toISOString().slice(0, 16) : '',
            objetivo: plan.objetivo || '',
            ementa: plan.ementa || '',
            conteudos: plan.conteudos ? plan.conteudos.join(', ') : '',
            recursosApoio: plan.recursosApoio ? plan.recursosApoio.join(', ') : '',
            tags: plan.tags ? plan.tags.join(', ') : ''
          });
        } catch (error) {
          console.error("Erro ao buscar plano:", error);
          toast.error("Erro ao carregar dados para edição.");
          navigate('/');
        } finally {
          setIsLoadingData(false);
        }
      };
      fetchPlan();
    }
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSmartAssist = async () => {
    if (formData.titulo.trim().length < 3) {
      toast.error('O Título precisa ter pelo menos 3 caracteres.');
      return;
    }
    if (formData.disciplina.trim().length < 2) {
      toast.error('A Disciplina precisa ter pelo menos 2 caracteres.');
      return;
    }
    if (formData.ementa.trim().length < 10) {
      toast.error('A Ementa precisa ter pelo menos 10 caracteres.');
      return;
    }

    setIsAILoading(true);
    const toastId = toast.loading('IA está analisando sua aula...');

    try {
      const response = await api.post('/smart-assist', {
        title: formData.titulo,
        discipline: formData.disciplina,
        summary: formData.ementa
      });

      const { conteudos, topicos, tags } = response.data;

      setFormData(prev => ({
        ...prev,
        conteudos: conteudos.join(', '),
        recursosApoio: topicos.join(', '),
        tags: tags.join(', ')
      }));

      toast.success('Sugestões geradas com sucesso!', { id: toastId });
    } catch (error) {
      console.error("Detalhes do erro da IA:", error);
      toast.error('Falha ao obter sugestões da IA.', { id: toastId });
    } finally {
      setIsAILoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const toastId = toast.loading(isEditing ? 'Atualizando plano...' : 'Salvando plano...');

    try {
      const payload = {
        ...formData,
        dataPrevista: new Date(formData.dataPrevista).toISOString(),
        conteudos: formData.conteudos.split(',').map(s => s.trim()).filter(Boolean),
        recursosApoio: formData.recursosApoio.split(',').map(s => s.trim()).filter(Boolean),
        tags: formData.tags.split(',').map(s => s.trim()).filter(Boolean),
      };

      // Se tiver ID, faz PUT, senão faz POST
      if (isEditing) {
        await api.put(`/lesson-plans/${id}`, payload);
        toast.success('Plano atualizado com sucesso!', { id: toastId });
      } else {
        await api.post('/lesson-plans', payload);
        toast.success('Plano salvo com sucesso!', { id: toastId });
      }
      navigate('/');
    } catch (error) {
      console.error("Detalhes do erro ao salvar:", error);
      toast.error('Erro ao salvar plano. Verifique os campos.', { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoadingData) {
    return <div className="p-8 text-center text-gray-500">Carregando dados do plano...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        {/* Título dinâmico */}
        <h2 className="text-2xl font-bold text-gray-800">
          {isEditing ? 'Editar Plano de Aula' : 'Novo Plano de Aula'}
        </h2>
        
        <button
          type="button"
          onClick={handleSmartAssist}
          disabled={isAILoading}
          className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-all disabled:opacity-50"
        >
          {isAILoading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
          {isAILoading ? 'Pensando...' : 'Gerar Recomendações com IA'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Título da Aula *</label>
            <input required type="text" name="titulo" value={formData.titulo} onChange={handleChange} className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-brand-red outline-none" placeholder="Ex: Introdução ao OSPF" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Disciplina *</label>
            <input required type="text" name="disciplina" value={formData.disciplina} onChange={handleChange} className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-brand-red outline-none" placeholder="Ex: Redes de Computadores" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Data Prevista *</label>
            <input required type="datetime-local" name="dataPrevista" value={formData.dataPrevista} onChange={handleChange} className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-brand-red outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Objetivo *</label>
            <textarea required name="objetivo" value={formData.objetivo} onChange={handleChange} rows="3" className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-brand-red outline-none" placeholder="O que o aluno deve aprender?"></textarea>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Ementa / Resumo *</label>
            <textarea required name="ementa" value={formData.ementa} onChange={handleChange} rows="3" className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-brand-red outline-none" placeholder="Resumo do conteúdo abordado..."></textarea>
          </div>
        </div>

        <hr className="border-t border-gray-200" />
        <p className="text-sm text-gray-500 mb-2">Os campos abaixo podem ser preenchidos manualmente ou via Inteligência Artificial (separados por vírgula).</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Conteúdos</label>
            <textarea name="conteudos" value={formData.conteudos} onChange={handleChange} rows="3" className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-brand-red bg-gray-50 outline-none" placeholder="Livro X, Artigo Y..."></textarea>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Recursos de Apoio</label>
            <textarea name="recursosApoio" value={formData.recursosApoio} onChange={handleChange} rows="3" className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-brand-red bg-gray-50 outline-none" placeholder="Projetor, Laboratório..."></textarea>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Tags</label>
            <input type="text" name="tags" value={formData.tags} onChange={handleChange} className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-brand-red bg-gray-50 outline-none" placeholder="redes, ospf, infraestrutura" />
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" disabled={isSaving} className="flex items-center gap-2 bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-900 transition-all disabled:opacity-50">
            {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            {/* Botão dinâmico */}
            {isEditing ? 'Atualizar Plano' : 'Salvar Plano'}
          </button>
        </div>
      </form>
    </div>
  );
}
