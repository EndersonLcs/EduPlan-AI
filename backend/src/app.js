require('dotenv').config();
const express = require('express');
const cors = require('cors');
const logger = require('./utils/logger');

// Importação dos roteadores
const lessonPlansRouter = require('./routes/lessonPlans');
const aiRouter = require('./routes/ai'); // Rota de IA (Smart Assist) criada no passo 4 inicial

const app = express();

app.use(cors());
app.use(express.json());

// Endpoint de Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

// Registrando as rotas da API
app.use('/api/lesson-plans', lessonPlansRouter);
app.use('/api', aiRouter);

// Inicialização do servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

module.exports = app;
