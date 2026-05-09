require('dotenv').config();

const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./src/config/db');
const { connectRedis } = require('./src/config/redis');
const errorMiddleware = require('./src/middleware/errorMiddleware');
const { logger } = require('./src/utils/logger');

const app = express();
const server = http.createServer(app);

const { Server } = require('socket.io');
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

connectDB();
connectRedis();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/v1/auth', authLimiter);

app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, service: 'RapidAid', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', require('./src/routes/authRoutes'));
app.use('/api/v1/users', require('./src/routes/userRoutes'));
app.use('/api/v1/trips', require('./src/routes/tripRoutes'));
app.use('/api/v1/chat', require('./src/routes/chatRoutes'));
app.use('/api/v1/hospitals', require('./src/routes/hospitalRoutes'));
app.use('/api/v1/cfr', require('./src/routes/cfrRoutes'));

require('./src/sockets')(io);

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => logger.info(`RapidAid backend listening on port ${PORT}`));

