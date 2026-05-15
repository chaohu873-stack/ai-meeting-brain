import express from 'express';
import cors from 'cors';
import { initDb } from './db/index.js';
import meetingsRouter from './routes/meetings.js';
import notesRouter from './routes/notes.js';
import todosRouter from './routes/todos.js';
import settingsRouter from './routes/settings.js';
import aiRouter from './routes/ai.js';
import searchRouter from './routes/search.js';
import decisionsRouter from './routes/decisions.js';
import relationsRouter from './routes/relations.js';
import { seedDemoData } from './db/seed.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

initDb();
seedDemoData();

app.use('/api/meetings', meetingsRouter);
app.use('/api/notes', notesRouter);
app.use('/api/todos', todosRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/search', searchRouter);
app.use('/api/decisions', decisionsRouter);
app.use('/api/relations', relationsRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
