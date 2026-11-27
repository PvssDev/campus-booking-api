import type { Request, Response } from 'express';
import { RoomService } from '../../infrastructure/services/room.service.js';
import { listRoomsQuerySchema } from '../validators/room.schemas.js';

export class RoomController {
  private service = new RoomService();

  list = async (req: Request, res: Response): Promise<void> => {
    const filters = listRoomsQuerySchema.parse(req.query);
    const rooms = await this.service.list(filters);
    res.status(200).json(rooms);
  };
}
