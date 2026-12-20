import 'dotenv/config';
import './jobs/pengingat.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import masterRoutes from './routes/master.js';
import pesananRoutes from './routes/pesanan.js';
import pelacakanRoutes from './routes/pelacakan.js';
import pengingatRoutes from './routes/pengingat.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const batas = (limit) => rateLimit({ windowMs: 15 * 60 * 1000, limit });
app.use('/api/auth/login', batas(20));
app.use('/api/pelacakan', batas(100));

app.use('/api/auth', authRoutes);
app.use('/api', masterRoutes);
app.use('/api/pesanan', pesananRoutes);
app.use('/api/pelacakan', pelacakanRoutes);
app.use('/api/pengingat', pengingatRoutes);

app.listen(process.env.PORT, () => console.log('Server jalan di port ' + process.env.PORT));
