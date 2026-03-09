import express from 'express'
import authMiddlewares from '../middlewares/auth.js'
import { connfirmPayment, createBooking, deleteBooking, getBooking, getOccupiedSeats, listBooking } from '../controllers/bookingControler.js';
const bookingRouter = express.Router();

bookingRouter.post('/', authMiddlewares, createBooking);
bookingRouter.get('/confirm-payment', connfirmPayment);
bookingRouter.get('/', listBooking);
bookingRouter.get('/occupied', getOccupiedSeats);

bookingRouter.get('/my', authMiddlewares, getBooking);
bookingRouter.delete('/:id', deleteBooking);
export default bookingRouter;
