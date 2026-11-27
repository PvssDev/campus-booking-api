import type { Request, Response } from 'express';
import { BookingService } from '../../infrastructure/services/booking.service.js';
import { createBookingSchema } from '../validators/booking.schemas.js';

export class BookingController {
  private service = new BookingService();

  create = async (req: Request, res: Response): Promise<void> => {
    const body = createBookingSchema.parse(req.body);
    const booking = await this.service.create(body);
    res.status(201).json(booking);
  };

  update = async (_req: Request, res: Response): Promise<void> => {
    res.status(501).json({
      error: 'NOT_IMPLEMENTED',
      message: 'Endpoint ainda não implementado.'
    });
  };

  delete = async (_req: Request, res: Response): Promise<void> => {
    res.status(501).json({
      error: 'NOT_IMPLEMENTED',
      message: 'Endpoint ainda não implementado.'
    });
  };
}
