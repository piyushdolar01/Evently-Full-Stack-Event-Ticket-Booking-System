import { prisma } from '../db/prisma';
import { HttpError } from '../utils/http-error';
import { z } from 'zod';

export const eventSchema = z.object({
  code: z.string().trim().min(3).max(20).transform(v => v.toUpperCase()),
  name: z.string().trim().min(3).max(120),
  venue: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(40),
  description: z.string().max(2000).optional().default(''),
  startsAt: z.string().datetime().refine(v => new Date(v) > new Date(), 'Event must be in the future'),
  price: z.number().finite().min(0),
  totalSeats: z.number().int().min(1),
  imageUrl: z.string().url().optional().or(z.literal('')).default(''),
});
export type EventInput = z.infer<typeof eventSchema>;
export async function listUpcoming() {
  return prisma.event.findMany({ where: { startsAt: { gt: new Date() } }, orderBy: { startsAt: 'asc' } });
}
export async function searchEvents(query: Record<string, string | undefined>) {
  const { q, category, venue, from, to, minPrice, maxPrice } = query;
  return prisma.event.findMany({
    where: {
      startsAt: { gt: new Date(), ...(from ? { gte: new Date(from) } : {}), ...(to ? { lte: new Date(to) } : {}) },
      ...(category ? { category: { equals: category } } : {}),
      ...(venue ? { venue: { contains: venue } } : {}),
      ...(q ? { OR: [{ name: { contains: q } }, { venue: { contains: q } }, { category: { contains: q } }] } : {}),
      ...(minPrice || maxPrice ? { price: { ...(minPrice ? { gte: Number(minPrice) } : {}), ...(maxPrice ? { lte: Number(maxPrice) } : {}) } } : {}),
    }, orderBy: { startsAt: 'asc' },
  });
}
export async function createEvent(input: EventInput) {
  const duplicate = await prisma.event.findUnique({ where: { code: input.code } });
  if (duplicate) throw new HttpError(409, 'Event code already exists');
  return prisma.event.create({ data: { ...input, availableSeats: input.totalSeats, startsAt: new Date(input.startsAt) } });
}
export async function updateEvent(id: string, input: Partial<EventInput>) {
  const current = await prisma.event.findUnique({ where: { id } });
  if (!current) throw new HttpError(404, 'Event not found');
  if (input.code) {
    const duplicate = await prisma.event.findFirst({ where: { code: input.code, NOT: { id } } });
    if (duplicate) throw new HttpError(409, 'Event code already exists');
  }
  const data: any = { ...input };
  if (input.startsAt) data.startsAt = new Date(input.startsAt);
  if (input.totalSeats !== undefined) {
    const sold = current.totalSeats - current.availableSeats;
    if (input.totalSeats < sold) throw new HttpError(400, 'Total seats cannot be lower than tickets already booked');
    data.availableSeats = input.totalSeats - sold;
  }
  return prisma.event.update({ where: { id }, data });
}
export async function deleteEvent(id: string) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw new HttpError(404, 'Event not found');
  const active = await prisma.booking.count({ where: { eventId: id, status: 'CONFIRMED' } });
  if (active) throw new HttpError(409, 'Cannot delete an event with confirmed bookings');
  await prisma.event.delete({ where: { id } });
}
export async function addSeats(id: string, seats: number) {
  if (!Number.isInteger(seats) || seats < 1) throw new HttpError(400, 'Seats must be a whole number of at least 1');
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw new HttpError(404, 'Event not found');
  return prisma.event.update({ where: { id }, data: { totalSeats: { increment: seats }, availableSeats: { increment: seats } } });
}
