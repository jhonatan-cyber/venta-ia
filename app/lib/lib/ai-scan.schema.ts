import { z } from 'zod';

export const TicketItemSchema = z.object({
  description: z.string(),
  quantity: z.number().int().positive('La cantidad debe ser un entero positivo'),
  unitPrice: z.number().nonnegative(),
});

export const TicketSchema = z.object({
  vendor: z.string().optional(),
  date: z.string().optional(), // ISO date string
  items: z.array(TicketItemSchema),
  totalAmount: z.number().nonnegative().optional(), // We'll calculate if not provided
});

export type TicketItem = z.infer<typeof TicketItemSchema>;
export type Ticket = z.infer<typeof TicketSchema>;

// Schema for the AI response (including raw text for logging)
export const AIScanResponseSchema = z.object({
  rawText: z.string(),
  ticket: TicketSchema,
});

export type AIScanResponse = z.infer<typeof AIScanResponseSchema>;