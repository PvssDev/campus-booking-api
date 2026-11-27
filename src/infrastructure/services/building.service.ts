import type { Usage } from '../../shared/types.js';
import { BuildingRepository } from '../repositories/building.repository.js';
import { AppError } from '../../shared/errors/AppError.js';

const DAILY_MINUTES_PER_ROOM = 840;

function roundTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

export class BuildingService {
  private repo = new BuildingRepository();

  async usage(buildingId: number, date: string): Promise<Usage> {
    const building = await this.repo.findById(buildingId);
    if (!building) {
      throw new AppError(404, 'BUILDING_NOT_FOUND', 'Prédio não encontrado.');
    }

    const from = new Date(`${date}T00:00:00-03:00`);
    const to = new Date(from.getTime() + 24 * 60 * 60 * 1000);

    const activeRooms = await this.repo.roomsWithBookings(buildingId, from, to);

    const rooms = activeRooms
      .map((room) => {
        const bookedMinutes = room.bookings.reduce((sum, booking) => {
          return sum + Math.round((booking.endAt.getTime() - booking.startAt.getTime()) / 60000);
        }, 0);

        const availableMinutes = DAILY_MINUTES_PER_ROOM - bookedMinutes;
        const usagePercentage = roundTwoDecimals((bookedMinutes / DAILY_MINUTES_PER_ROOM) * 100);

        return {
          roomId: room.id,
          name: room.name,
          bookings: room.bookings.length,
          bookedMinutes,
          availableMinutes,
          usagePercentage
        };
      })
      .sort((a, b) => {
        if (b.usagePercentage !== a.usagePercentage) {
          return b.usagePercentage - a.usagePercentage;
        }
        return a.roomId - b.roomId;
      });

    const totalRooms = rooms.length;
    const totalBookings = rooms.reduce((sum, r) => sum + r.bookings, 0);
    const totalAvailableMinutes = totalRooms * DAILY_MINUTES_PER_ROOM;
    const totalBookedMinutes = rooms.reduce((sum, r) => sum + r.bookedMinutes, 0);
    const overallUsagePercentage =
      totalAvailableMinutes === 0
        ? 0
        : roundTwoDecimals((totalBookedMinutes / totalAvailableMinutes) * 100);

    return {
      buildingId: building.id,
      buildingName: building.name,
      date,
      totalRooms,
      totalBookings,
      totalAvailableMinutes,
      totalBookedMinutes,
      overallUsagePercentage,
      rooms
    };
  }
}
