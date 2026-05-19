const express = require('express');
const { z } = require('zod');
const logger = require('../utils/logger');
const { generateLessonRecommendations } = require('../services/aiService');

const router = express.Router();

// Schema de validação do Zod
const aiRequestSchema = z.object({
  title: z.string().min(3),
  discipline: z.string().min(2),
  summary: z.string().min(10)
});

router.post('/smart-assist', async (req, res) => {
  try {
    const startTime = Date.now();
    
    // Valida os dados que chegaram do frontend
    const data = aiRequestSchema.parse(req.body);

    // Chama o nosso serviço que se comunica com o Gemini
    const aiResponse = await generateLessonRecommendations(data.title, data.discipline, data.summary);
    
    const latency = ((Date.now() - startTime) / 1000).toFixed(1);
    
    // Log estruturado exigido no desafio
    logger.info(`AI Request: Title="${data.title}", Discipline="${data.discipline}", Latency=${latency}s`);

    // Retorna as sugestões da IA para o usuário
    res.json(aiResponse);

  } catch (error) {
    logger.error('Erro ao processar Smart Assist', { error: error.message });
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
