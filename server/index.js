import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';
import apiRouter from './routes/index.js';

const app = express();
const PORT = 3005;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', authRouter);
app.use('/api', apiRouter);

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', app: 'ERP MBG', version: '1.0.0', timestamp: new Date().toISOString() })
);

app.listen(PORT, () => {
  console.log(`✅ ERP MBG Server running on http://localhost:${PORT}`);
  console.log(`   API: http://localhost:${PORT}/api`);
});
