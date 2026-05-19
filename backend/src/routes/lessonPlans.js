const express = require('express');
const { z } = require('zod');
const prisma = require('../utils/prismaClient');
const logger = require('../utils/logger');

const router = express.Router();

// Schema de Validação para Cadastro e Edição
const lessonPlanSchema = z.object({
  titulo: z.string().min(3),
  objetivo: z.string().min(5),
  ementa: z.string().min(10),
  dataPrevista: z.string().datetime(),
  disciplina: z.string().min(2),
  conteudos: z.array(z.string()).optional().default([]),
  recursosApoio: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()).optional().default([])
});

// CADASTRAR
router.post('/', async (req, res) => {
  try {
    const data = lessonPlanSchema.parse(req.body);
    const lessonPlan = await prisma.lessonPlan.create({ data });
    logger.info(`Plano de aula criado: ${lessonPlan.id}`);
    res.status(201).json(lessonPlan);
  } catch (error) {
    logger.error('Erro de validação ou banco ao criar plano', { error: error.message });
    res.status(400).json({ error: error.message });
  }
});

// Listar com Busca, Filtros, Ordenação e Paginação
router.get('/', async (req, res) => {
  try {
    const { search, disciplina, tag, sortBy = 'createdAt', order = 'desc', page = 1, limit = 10 } = req.query;
    
    const where = {};
    if (search) where.titulo = { contains: search, mode: 'insensitive' };
    if (disciplina) where.disciplina = { contains: disciplina, mode: 'insensitive' };

    let plans = await prisma.lessonPlan.findMany({
      where,
      orderBy: { [sortBy]: order }
    });

    // Filtro TAGS (busca parcial e case-insensitive)
    if (tag) {
      const tagLower = tag.toLowerCase();
      plans = plans.filter(plan =>
        plan.tags.some(t => t.toLowerCase().includes(tagLower))
      );
    }

    const total = plans.length;
    const skip = (Number(page) - 1) * Number(limit);
    const paginatedPlans = plans.slice(skip, skip + Number(limit));

    res.json({
      meta: {
        total,
        page: Number(page),
        totalPages: Math.ceil(total / Number(limit))
      },
      data: paginatedPlans
    });
  } catch (error) {
    logger.error('Erro ao listar planos', { error: error.message });
    res.status(500).json({ error: 'Erro interno ao buscar planos de aula.' });
  }
});

// EXCLUIR
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.lessonPlan.delete({ where: { id: Number(id) } });
    logger.info(`Plano de aula excluído: ${id}`);
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Buscar um plano de aula específico pelo ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // O Prisma procura pelo ID único
    const plan = await prisma.lessonPlan.findUnique({
      where: { id: Number(id) }
    });

    if (!plan) {
      return res.status(404).json({ error: 'Plano não encontrado' });
    }

    res.json(plan);
  } catch (error) {
    logger.error('Erro ao buscar plano por ID', { error: error.message });
    res.status(500).json({ error: 'Erro interno ao buscar o plano de aula.' });
  }
});

// Atualizar um plano existente (PUT)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    
    // O Prisma atualiza o registo correspondente ao ID
    const updatedPlan = await prisma.lessonPlan.update({
      where: { id: Number(id) },
      data
    });
    
    logger.info(`Plano de aula atualizado: ${id}`);
    res.json(updatedPlan);
  } catch (error) {
    logger.error('Erro ao atualizar plano', { error: error.message });
    res.status(500).json({ error: 'Erro interno ao atualizar o plano de aula.' });
  }
});

module.exports = router;
