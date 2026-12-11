import { describe, it, expect, beforeEach } from 'vitest';
import { prisma } from '../src/db/prisma';
import { bookTickets, cancelBooking, type AttendeeDetails } from '../src/services/booking.service';
import { HttpError } from '../src/utils/http-error';

const attendee: AttendeeDetails = {
  attendeeName: 'Test Attendee',
  attendeeEmail: 'attendee@example.com',
  attendeePhone: '+91 98765 43210',
};

describe('booking business rules', () => {
  let userId: string;
  let eventId: string;
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    const user = await prisma.user.create({ data: { name: 'Test User', email: `test${Date.now()}@example.com`, passwordHash: 'hash' } });
    userId = user.id;
    const event = await prisma.event.create({ data: { code: `T-${Date.now()}`, name: 'Test Live', venue: 'Hall A', category: 'Concert', startsAt: new Date(Date.now() + 86400000), price: 100, totalSeats: 5, availableSeats: 5 } });
    eventId = event.id;
  });

  it('rejects fractional and zero ticket counts without changing inventory', async () => {
    await expect(bookTickets(userId, eventId, 0, attendee)).rejects.toBeInstanceOf(HttpError);
    await expect(bookTickets(userId, eventId, 1.5, attendee)).rejects.toBeInstanceOf(HttpError);
    expect((await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).availableSeats).toBe(5);
  });

  it('rejects overbooking without changing inventory', async () => {
    await expect(bookTickets(userId, eventId, 6, attendee)).rejects.toThrow('Not enough seats');
    expect((await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).availableSeats).toBe(5);
  });

  it('stores attendee details, reference, price snapshot and decrements seats', async () => {
    const booking = await bookTickets(userId, eventId, 2, attendee);
    expect(booking.totalPrice).toBe(200);
    expect(booking.unitPrice).toBe(100);
    expect(booking.attendeeName).toBe('Test Attendee');
    expect(booking.attendeeEmail).toBe('attendee@example.com');
    expect(booking.bookingReference).toMatch(/^EVT-[A-F0-9]+$/);
    expect((await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).availableSeats).toBe(3);
  });

  it('prevents a duplicate active booking for the same customer and event', async () => {
    await bookTickets(userId, eventId, 1, attendee);
    await expect(bookTickets(userId, eventId, 1, attendee)).rejects.toThrow('already have an active booking');
    expect((await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).availableSeats).toBe(4);
  });

  it('restores seats on cancellation and prevents a second cancellation', async () => {
    const booking = await bookTickets(userId, eventId, 2, attendee);
    await cancelBooking(userId, booking.id);
    expect((await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).availableSeats).toBe(5);
    await expect(cancelBooking(userId, booking.id)).rejects.toThrow('already cancelled');
  });

  it('allows a new booking after the previous booking is cancelled', async () => {
    const first = await bookTickets(userId, eventId, 1, attendee);
    await cancelBooking(userId, first.id);
    const second = await bookTickets(userId, eventId, 2, attendee);
    expect(second.status).toBe('CONFIRMED');
  });

  it('does not allow another user to cancel the booking', async () => {
    const booking = await bookTickets(userId, eventId, 1, attendee);
    await expect(cancelBooking('not-the-owner', booking.id)).rejects.toThrow('own booking');
  });

  it('rejects booking of past events', async () => {
    await prisma.event.update({ where: { id: eventId }, data: { startsAt: new Date(Date.now() - 1000) } });
    await expect(bookTickets(userId, eventId, 1, attendee)).rejects.toThrow('already started');
  });
});
