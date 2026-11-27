import type { Booking } from '@prisma/client';
import type { CreateBooking, UpdateBooking } from '../../shared/types.js';
import { BookingRepository } from '../repositories/booking.repository.js';
import { RoomRepository } from '../repositories/room.repository.js';
import { AppError } from '../../shared/errors/AppError.js';

const RECIFE_OFFSET_MS = 3 * 60 * 60 * 1000;
const OPENING_MINUTES = 8 * 60;
const CLOSING_MINUTES = 22 * 60;
const MAX_DURATION_MINUTES = 120;

function toRecifeLocal(date: Date): Date {
  return new Date(date.getTime() - RECIFE_OFFSET_MS);
}

function validateBookingInterval(startAt: Date, endAt: Date): void {
  if (endAt.getTime() <= startAt.getTime()) {
    throw new AppError(
      400,
      'INVALID_BOOKING_INTERVAL',
      'O horário de término deve ser posterior ao horário de início.'
    );
  }

  if (startAt.getTime() <= Date.now()) {
    throw new AppError(
      400,
      'BOOKING_MUST_BE_FUTURE',
      'O horário de início da reserva deve estar no futuro.'
    );
  }

  const durationMinutes = (endAt.getTime() - startAt.getTime()) / 60000;
  if (durationMinutes > MAX_DURATION_MINUTES) {
    throw new AppError(
      400,
      'BOOKING_DURATION_EXCEEDED',
      'A duração máxima de uma reserva é de 2 horas.'
    );
  }

  const startLocal = toRecifeLocal(startAt);
  const endLocal = toRecifeLocal(endAt);

  const sameLocalDay =
    startLocal.getUTCFullYear() === endLocal.getUTCFullYear() &&
    startLocal.getUTCMonth() === endLocal.getUTCMonth() &&
    startLocal.getUTCDate() === endLocal.getUTCDate();

  if (!sameLocalDay) {
    throw new AppError(
      400,
      'BOOKING_CROSSES_DAYS',
      'A reserva não pode atravessar dias diferentes no horário de Recife.'
    );
  }

  const startMinutes = startLocal.getUTCHours() * 60 + startLocal.getUTCMinutes();
  const endMinutes = endLocal.getUTCHours() * 60 + endLocal.getUTCMinutes();

  if (startMinutes < OPENING_MINUTES || endMinutes > CLOSING_MINUTES) {
    throw new AppError(
      400,
      'BOOKING_OUTSIDE_OPERATING_HOURS',
      'As reservas devem ocorrer entre 08h00 e 22h00 no horário de Recife.'
    );
  }
}

export class BookingService {
  private repo = new BookingRepository();
  private roomRepo = new RoomRepository();

  async create(data: CreateBooking): Promise<Booking> {
    const startAt = new Date(data.startAt);
    const endAt = new Date(data.endAt);

    validateBookingInterval(startAt, endAt);

    const user = await this.repo.findUser(data.userId);
    if (!user) {
      throw new AppError(404, 'USER_NOT_FOUND', 'Usuário não encontrado.');
    }

    const room = await this.roomRepo.findById(data.roomId);
    if (!room) {
      throw new AppError(404, 'ROOM_NOT_FOUND', 'Sala não encontrada.');
    }

    if (!room.active) {
      throw new AppError(409, 'ROOM_INACTIVE', 'Não é possível reservar uma sala inativa.');
    }

    const roomConflict = await this.repo.findRoomConflict(data.roomId, startAt, endAt);
    if (roomConflict) {
      throw new AppError(
        409,
        'ROOM_BOOKING_CONFLICT',
        'A sala já possui outra reserva em horário conflitante.'
      );
    }

    const userConflict = await this.repo.findUserConflict(data.userId, startAt, endAt);
    if (userConflict) {
      throw new AppError(
        409,
        'USER_BOOKING_CONFLICT',
        'O usuário já possui outra reserva em horário conflitante.'
      );
    }

    return this.repo.create({
      userId: data.userId,
      roomId: data.roomId,
      startAt,
      endAt,
      purpose: data.purpose
    });
  }

  async update(id: number, data: UpdateBooking): Promise<Booking> {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Reserva não encontrada.');
    }

    if (existing.startAt.getTime() <= Date.now()) {
      throw new AppError(
        409,
        'BOOKING_ALREADY_STARTED',
        'Não é possível alterar uma reserva que já iniciou.'
      );
    }

    const roomId = data.roomId ?? existing.roomId;
    const startAt = data.startAt ? new Date(data.startAt) : existing.startAt;
    const endAt = data.endAt ? new Date(data.endAt) : existing.endAt;
    const purpose = data.purpose ?? existing.purpose;

    validateBookingInterval(startAt, endAt);

    const room = await this.roomRepo.findById(roomId);
    if (!room) {
      throw new AppError(404, 'ROOM_NOT_FOUND', 'Sala não encontrada.');
    }

    if (!room.active) {
      throw new AppError(409, 'ROOM_INACTIVE', 'Não é possível reservar uma sala inativa.');
    }

    const roomConflict = await this.repo.findRoomConflict(roomId, startAt, endAt, id);
    if (roomConflict) {
      throw new AppError(
        409,
        'ROOM_BOOKING_CONFLICT',
        'A sala já possui outra reserva em horário conflitante.'
      );
    }

    const userConflict = await this.repo.findUserConflict(existing.userId, startAt, endAt, id);
    if (userConflict) {
      throw new AppError(
        409,
        'USER_BOOKING_CONFLICT',
        'O usuário já possui outra reserva em horário conflitante.'
      );
    }

    return this.repo.update(id, {
      roomId,
      startAt,
      endAt,
      purpose
    });
  }

  async delete(id: number): Promise<void> {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Reserva não encontrada.');
    }

    if (existing.startAt.getTime() <= Date.now()) {
      throw new AppError(
        409,
        'BOOKING_ALREADY_STARTED',
        'Não é possível cancelar uma reserva que já iniciou.'
      );
    }

    await this.repo.delete(id);
  }
}
