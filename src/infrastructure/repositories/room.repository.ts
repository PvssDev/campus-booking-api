import type { Prisma, Room } from '@prisma/client';
import type { RoomFilters } from '../../shared/types.js';
import { prisma } from '../prisma/index.js';

export class RoomRepository {
  async list(filters: RoomFilters): Promise<Room[]> {
    const conditions: Prisma.RoomWhereInput[] = [];

    if (filters.buildingId !== undefined) {
      conditions.push({ buildingId: filters.buildingId });
    }

    if (filters.type !== undefined) {
      conditions.push({ type: filters.type });
    }

    if (filters.minCapacity !== undefined) {
      conditions.push({ capacity: { gte: filters.minCapacity } });
    }

    if (filters.active !== undefined) {
      conditions.push({ active: filters.active });
    }

    if (filters.name !== undefined) {
      conditions.push({
        name: {
          contains: filters.name,
          mode: 'insensitive'
        }
      });
    }

    return prisma.room.findMany({
      where: conditions.length > 0 ? { AND: conditions } : undefined,
      orderBy: [{ name: 'asc' }, { id: 'asc' }]
    });
  }

  async findById(id: number): Promise<Room | null> {
    return prisma.room.findUnique({
      where: { id }
    });
  }
}
