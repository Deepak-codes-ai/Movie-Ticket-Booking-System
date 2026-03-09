import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import path from 'path';
import { connectDB } from './config/db.js';
import userRouter from './routes/userRouter.js';
import movieRouter from './routes/movieRoutes.js';
import bookingRouter from './routes/bookingRouter.js';

const app = express();
const PORT = 3001;

//MIDLLEWARES
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//DB
connectDB();

//ROUTES
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/api/auth', userRouter);
app.use('/api/movies', movieRouter)
app.use('/api/bookings', bookingRouter)

app.get('/', (req, res) => {
  res.send('API Working');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
})
