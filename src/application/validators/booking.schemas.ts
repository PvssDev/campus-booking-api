import { z } from 'zod';

const MAX_INT32 = 2147483647;
const isoWithOffsetRegex =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

const positiveIntId = z
  .number({ invalid_type_error: 'Deve ser um número inteiro positivo.' })
  .int('Deve ser um número inteiro.')
  .positive('Deve ser maior que zero.')
  .max(MAX_INT32, 'Identificador excede o limite permitido.');

const isoMinuteDateTime = z
  .string({ required_error: 'Horário obrigatório.' })
  .regex(isoWithOffsetRegex, 'Use formato ISO 8601 com offset explícito (ex: -03:00 ou Z).')
  .refine((val) => {
    const date = new Date(val);
    return !Number.isNaN(date.getTime());
  }, 'Data/hora inválida.')
  .refine((val) => {
    const date = new Date(val);
    return date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0;
  }, 'Os horários devem ter precisão de minutos (segundos e milissegundos iguais a 00).');

export const bookingIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'O id da reserva deve ser um inteiro positivo.')
    .transform(Number)
    .refine((n) => Number.isInteger(n) && n >= 1 && n <= MAX_INT32, {
      message: 'O id da reserva deve ser um inteiro positivo válido.'
    })
});

export const createBookingSchema = z
  .object({
    userId: positiveIntId,
    roomId: positiveIntId,
    startAt: isoMinuteDateTime,
    endAt: isoMinuteDateTime,
    purpose: z
      .string({ required_error: 'A finalidade é obrigatória.' })
      .trim()
      .min(1, 'A finalidade deve ter entre 1 e 200 caracteres.')
      .max(200, 'A finalidade deve ter entre 1 e 200 caracteres.')
  })
  .strict();

export const updateBookingSchema = z
  .object({
    roomId: positiveIntId.optional(),
    startAt: isoMinuteDateTime.optional(),
    endAt: isoMinuteDateTime.optional(),
    purpose: z
      .string()
      .trim()
      .min(1, 'A finalidade deve ter entre 1 e 200 caracteres.')
      .max(200, 'A finalidade deve ter entre 1 e 200 caracteres.')
      .optional()
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo editável para atualizar a reserva.'
  });
