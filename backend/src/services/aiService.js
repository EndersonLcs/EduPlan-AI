const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

// Inicializa o SDK usando a chave do nosso .env
const genAI = new GoogleGenerativeAI(process.env.AI_API_KEY);

async function generateLessonRecommendations(title, discipline, summary) {
  try {
    // Escolhemos o modelo flash por ser otimizado para velocidade e tarefas de texto
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        // Feature poderosa: força o Gemini a responder estritamente com um JSON válido
        responseMimeType: "application/json",
      }
    });

    const prompt = `
    Você é um Assistente Pedagógico.
    Com base no plano de aula abaixo, sugira conteúdos complementares, tópicos relacionados e exatamente 3 tags adequadas.
    Retorne ESTRITAMENTE um objeto JSON.

    Título da Aula: ${title}
    Disciplina: ${discipline}
    Ementa/Resumo: ${summary}

    Formato JSON esperado:
    {
      "conteudos": ["livro X", "artigo Y", "vídeo Z"],
      "topicos": ["tópico 1", "tópico 2"],
      "tags": ["tag1", "tag2", "tag3"]
    }
    `;

    // Executa a chamada para a IA
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Como garantimos o mimeType, podemos fazer o parse direto com segurança
    return JSON.parse(responseText);

  } catch (error) {
    logger.error('Erro na integração com Google Gemini', { detalhe: error.message });
    throw new Error('Falha ao comunicar com o serviço de Inteligência Artificial.');
  }
}

module.exports = { generateLessonRecommendations };
