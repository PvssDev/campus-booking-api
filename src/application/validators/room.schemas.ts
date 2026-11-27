import { z } from 'zod';
import { RoomType } from '@prisma/client';

const MAX_INT32 = 2147483647;

const positiveIntFromQuery = z
  .string()
  .regex(/^\d+$/, 'Deve ser um número inteiro positivo.')
  .transform(Number)
  .refine((n) => Number.isInteger(n) && n >= 1 && n <= MAX_INT32, {
    message: 'Deve ser um inteiro positivo válido.'
  });

const booleanFromQuery = z
  .enum(['true', 'false'])
  .transform((val) => val === 'true');

export const listRoomsQuerySchema = z
  .object({
    buildingId: positiveIntFromQuery.optional(),
    type: z.nativeEnum(RoomType).optional(),
    minCapacity: positiveIntFromQuery.optional(),
    active: booleanFromQuery.optional(),
    name: z.string().trim().min(1, 'O filtro name não pode ser vazio.').optional()
  })
  .strict();
