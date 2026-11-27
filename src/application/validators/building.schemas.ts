import { z } from 'zod';

const MAX_INT32 = 2147483647;

export const buildingIdParamSchema = z.object({
  buildingId: z
    .string()
    .regex(/^\d+$/, 'O buildingId deve ser um inteiro positivo.')
    .transform(Number)
    .refine((n) => Number.isInteger(n) && n >= 1 && n <= MAX_INT32, {
      message: 'O buildingId deve ser um inteiro positivo válido.'
    })
});

function isRealDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const buildingUsageQuerySchema = z
  .object({
    date: z
      .string({ required_error: 'O parâmetro date é obrigatório.' })
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'A data deve estar no formato YYYY-MM-DD.')
      .refine(isRealDate, 'A data informada não é válida.')
  })
  .strict();
