import { randomBytes } from 'crypto';
import { prisma } from '../db/prisma';
import { HttpError } from '../utils/http-error';

export type AttendeeDetails = {
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  attendeeNotes?: string;
};

function createBookingReference() {
  return `EVT-${randomBytes(6).toString('hex').toUpperCase()}`;
}

export async function bookTickets(
  userId: string,
  eventId: string,
  tickets: number,
  attendee: AttendeeDetails,
) {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new HttpError(400, 'Tickets must be a whole number of at least 1');
  }

  return prisma.$transaction(async tx => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) throw new HttpError(404, 'Event not found');
    if (event.startsAt <= new Date()) throw new HttpError(400, 'This event has already started');

    const existing = await tx.booking.findFirst({
      where: { userId, eventId, status: 'CONFIRMED' },
      select: { id: true, bookingReference: true },
    });
    if (existing) {
      throw new HttpError(409, `You already have an active booking for this event (${existing.bookingReference || existing.id}). Check My Bookings.`);
    }

    if (tickets > event.availableSeats) throw new HttpError(400, 'Not enough seats available');
    const updated = await tx.event.updateMany({
      where: { id: eventId, availableSeats: { gte: tickets }, startsAt: { gt: new Date() } },
      data: { availableSeats: { decrement: tickets } },
    });
    if (updated.count !== 1) throw new HttpError(409, 'Seats are no longer available; refresh and try again');

    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        unitPrice: event.price,
        totalPrice: event.price * tickets,
        attendeeName: attendee.attendeeName.trim(),
        attendeeEmail: attendee.attendeeEmail.trim().toLowerCase(),
        attendeePhone: attendee.attendeePhone.trim(),
        attendeeNotes: attendee.attendeeNotes?.trim() || null,
        bookingReference: createBookingReference(),
        activeBookingKey: `${userId}:${eventId}`,
        status: 'CONFIRMED',
      },
      include: { event: true },
    });
    // Remember the contact number so the next checkout can prefill it.
    await tx.user.update({ where: { id: userId }, data: { phone: attendee.attendeePhone.trim() } });
    return booking;
  });
}

export async function getMyBookings(userId: string) {
  return prisma.booking.findMany({ where: { userId }, include: { event: true }, orderBy: { bookedAt: 'desc' } });
}

export async function getAdminBookings() {
  return prisma.booking.findMany({
    include: { event: true, user: { select: { id: true, name: true, email: true } } },
    orderBy: { bookedAt: 'desc' },
    take: 200,
  });
}

export async function cancelBooking(userId: string, bookingId: string) {
  return prisma.$transaction(async tx => {
    const booking = await tx.booking.findUnique({ where: { id: bookingId }, include: { event: true } });
    if (!booking) throw new HttpError(404, 'Booking not found');
    if (booking.userId !== userId) throw new HttpError(403, 'You can only cancel your own booking');
    if (booking.status === 'CANCELLED') throw new HttpError(409, 'Booking is already cancelled');
    if (booking.event.startsAt <= new Date()) throw new HttpError(400, 'Bookings can only be cancelled before the event starts');
    const changed = await tx.booking.updateMany({ where: { id: bookingId, status: 'CONFIRMED' }, data: { status: 'CANCELLED', activeBookingKey: null } });
    if (changed.count !== 1) throw new HttpError(409, 'Booking is already cancelled');
    await tx.event.update({ where: { id: booking.eventId }, data: { availableSeats: { increment: booking.tickets } } });
    return { ...booking, status: 'CANCELLED' as const };
  });
}
