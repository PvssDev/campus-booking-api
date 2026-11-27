import type { Request, Response } from 'express';
import { BookingService } from '../../infrastructure/services/booking.service.js';
import {
  bookingIdParamSchema,
  createBookingSchema,
  updateBookingSchema
} from '../validators/booking.schemas.js';

export class BookingController {
  private service = new BookingService();

  create = async (req: Request, res: Response): Promise<void> => {
    const body = createBookingSchema.parse(req.body);
    const booking = await this.service.create(body);
    res.status(201).json(booking);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { id } = bookingIdParamSchema.parse(req.params);
    const body = updateBookingSchema.parse(req.body);
    const booking = await this.service.update(id, body);
    res.status(200).json(booking);
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const { id } = bookingIdParamSchema.parse(req.params);
    await this.service.delete(id);
    res.status(204).send();
  };
}
