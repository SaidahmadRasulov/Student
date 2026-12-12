import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import apiRouter from './routes/api.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { cacheService } from './services/cacheService.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.frontendOrigin,
    methods: ['GET', 'POST', 'PUT'],
  })
);
app.use(express.json());

app.use('/api', apiRouter);
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Talabalar Loyihalari Ko‘rgazmasi API http://localhost:${env.port} da ishga tushdi`);
  cacheService.syncNow().catch((err) => {
    console.warn('[Boshlang‘ich sinxronizatsiya] Google Sheets kechiktirildi:', err.message);
  });
});
