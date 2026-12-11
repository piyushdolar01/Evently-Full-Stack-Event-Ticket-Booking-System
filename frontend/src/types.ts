export type User = { id: string; name: string; email: string; phone?: string | null; role: 'USER' | 'ADMIN' };
export type EventItem = {
  id: string; code: string; name: string; venue: string; category: string;
  description: string; startsAt: string; price: number; totalSeats: number;
  availableSeats: number; imageUrl: string;
};
export type AttendeeDetails = {
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  attendeeNotes?: string;
};
export type Booking = {
  id: string; bookingReference?: string | null; tickets: number;
  unitPrice: number; totalPrice: number; bookedAt: string;
  status: 'CONFIRMED' | 'CANCELLED'; attendeeName?: string | null;
  attendeeEmail?: string | null; attendeePhone?: string | null;
  attendeeNotes?: string | null; event: EventItem;
};
export type AdminBooking = Booking & { user: Pick<User, 'id' | 'name' | 'email'> };
