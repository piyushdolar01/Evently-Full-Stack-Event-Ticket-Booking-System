import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash('Admin123!', 12);
  const userHash = await bcrypt.hash('User123!', 12);
  await prisma.user.upsert({ where: { email: 'admin@evently.dev' }, update: {}, create: { name: 'Evently Admin', email: 'admin@evently.dev', passwordHash: adminHash, role: 'ADMIN' } });
  await prisma.user.upsert({ where: { email: 'user@evently.dev' }, update: {}, create: { name: 'Alex Morgan', email: 'user@evently.dev', passwordHash: userHash } });

  // Seed 24 upcoming demo events across 24 Indian cities.
  // Upsert makes this script safe to run more than once and preserves existing bookings.
  const events = [
    { code: 'EVT-AHD-001', name: 'Neon Nights Music Festival', venue: 'Riverfront Event Ground, Ahmedabad', category: 'Concert', description: 'A high-energy live music festival with indie, electronic and Bollywood performances.', startsAt: new Date(Date.now() + 7 * 86400000), price: 1499, totalSeats: 850, availableSeats: 850, imageUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-MUM-002', name: 'Mumbai Indie Live', venue: 'Jio World Garden, Mumbai', category: 'Concert', description: 'Discover emerging Indian artists and celebrated independent bands.', startsAt: new Date(Date.now() + 12 * 86400000), price: 1799, totalSeats: 1200, availableSeats: 1200, imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-DEL-003', name: 'India FutureTech Summit', venue: 'Bharat Mandapam, New Delhi', category: 'Conference', description: 'A full-day summit on AI, cloud, cybersecurity and product innovation.', startsAt: new Date(Date.now() + 18 * 86400000), price: 2499, totalSeats: 900, availableSeats: 900, imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-BLR-004', name: 'Bengaluru Startup Connect', venue: 'Palace Grounds, Bengaluru', category: 'Networking', description: 'Meet founders, investors and builders shaping the next generation of startups.', startsAt: new Date(Date.now() + 22 * 86400000), price: 999, totalSeats: 600, availableSeats: 600, imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-PUN-005', name: 'Pune Comedy Carnival', venue: 'The Mills Social, Pune', category: 'Comedy', description: 'A laughter-filled evening featuring popular stand-up comics and fresh talent.', startsAt: new Date(Date.now() + 27 * 86400000), price: 799, totalSeats: 350, availableSeats: 350, imageUrl: 'https://images.unsplash.com/photo-1524366859373-7c6f4b7e9f4b?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-HYD-006', name: 'Hyderabad Food & Culture Fest', venue: 'Hitex Exhibition Centre, Hyderabad', category: 'Festival', description: 'Taste regional favourites, explore food stalls and enjoy live cultural performances.', startsAt: new Date(Date.now() + 32 * 86400000), price: 599, totalSeats: 1500, availableSeats: 1500, imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-CHN-007', name: 'Chennai Classical Arts Evening', venue: 'Music Academy, Chennai', category: 'Theatre', description: 'An elegant evening celebrating classical music, dance and performing arts.', startsAt: new Date(Date.now() + 37 * 86400000), price: 899, totalSeats: 420, availableSeats: 420, imageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-KOL-008', name: 'Kolkata Literature & Ideas', venue: 'Biswa Bangla Convention Centre, Kolkata', category: 'Conference', description: 'Writers, readers and thinkers come together for conversations and readings.', startsAt: new Date(Date.now() + 42 * 86400000), price: 699, totalSeats: 500, availableSeats: 500, imageUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-JAI-009', name: 'Jaipur Heritage Arts Festival', venue: 'Jawahar Kala Kendra, Jaipur', category: 'Festival', description: 'A colourful celebration of folk music, crafts, storytelling and local cuisine.', startsAt: new Date(Date.now() + 47 * 86400000), price: 749, totalSeats: 700, availableSeats: 700, imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-LKO-010', name: 'Lucknow Nawabi Food Trail', venue: 'Indira Gandhi Pratishthan, Lucknow', category: 'Food', description: 'Explore Awadhi flavours with chef sessions, tasting counters and food stories.', startsAt: new Date(Date.now() + 52 * 86400000), price: 1099, totalSeats: 450, availableSeats: 450, imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-CHD-011', name: 'Chandigarh Design Week', venue: 'Tagore Theatre, Chandigarh', category: 'Exhibition', description: 'A showcase of graphic design, architecture, fashion and creative technology.', startsAt: new Date(Date.now() + 57 * 86400000), price: 899, totalSeats: 550, availableSeats: 550, imageUrl: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-KOC-012', name: 'Kochi Ocean & Sustainability Forum', venue: 'Bolgatty Palace, Kochi', category: 'Conference', description: 'Talks and workshops on ocean health, climate action and sustainable living.', startsAt: new Date(Date.now() + 62 * 86400000), price: 1299, totalSeats: 380, availableSeats: 380, imageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-IND-013', name: 'Indore Garba & Dance Night', venue: 'Labour Chowk Grounds, Indore', category: 'Dance', description: 'An energetic dance night with live dhol, music and festive performances.', startsAt: new Date(Date.now() + 67 * 86400000), price: 499, totalSeats: 1800, availableSeats: 1800, imageUrl: 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-BHO-014', name: 'Bhopal Theatre Showcase', venue: 'Ravindra Bhavan, Bhopal', category: 'Theatre', description: 'Contemporary and classic stage productions by acclaimed theatre groups.', startsAt: new Date(Date.now() + 72 * 86400000), price: 649, totalSeats: 300, availableSeats: 300, imageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-NAG-015', name: 'Nagpur Orange City Run', venue: 'Yeshwant Stadium, Nagpur', category: 'Sports', description: 'A community fitness event with timed running categories for all levels.', startsAt: new Date(Date.now() + 77 * 86400000), price: 399, totalSeats: 1000, availableSeats: 1000, imageUrl: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-SUR-016', name: 'Surat Business & Innovation Expo', venue: 'SIECC, Surat', category: 'Exhibition', description: 'Explore business solutions, new products and entrepreneurship opportunities.', startsAt: new Date(Date.now() + 82 * 86400000), price: 799, totalSeats: 650, availableSeats: 650, imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-VAD-017', name: 'Vadodara Symphony Night', venue: 'Laxmi Vilas Palace Lawns, Vadodara', category: 'Concert', description: 'An open-air orchestral performance featuring film and classical favourites.', startsAt: new Date(Date.now() + 87 * 86400000), price: 1199, totalSeats: 500, availableSeats: 500, imageUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-GOA-018', name: 'Goa Sunset Electronic Festival', venue: 'Baga Beach Event Arena, Goa', category: 'Festival', description: 'Sunset sessions, electronic music and immersive stage production.', startsAt: new Date(Date.now() + 92 * 86400000), price: 1999, totalSeats: 1400, availableSeats: 1400, imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-RIS-019', name: 'Rishikesh Wellness & Yoga Retreat', venue: 'Ganga Resort, Rishikesh', category: 'Wellness', description: 'Guided yoga, mindfulness sessions and wellness workshops by the river.', startsAt: new Date(Date.now() + 97 * 86400000), price: 1599, totalSeats: 240, availableSeats: 240, imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-SHI-020', name: 'Shimla Mountain Film Festival', venue: 'Gaiety Theatre, Shimla', category: 'Film', description: 'Independent films and documentaries celebrating mountains and adventure.', startsAt: new Date(Date.now() + 102 * 86400000), price: 699, totalSeats: 320, availableSeats: 320, imageUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-AGR-021', name: 'Agra Photography Walk', venue: 'Taj Nature Walk, Agra', category: 'Workshop', description: 'A guided photography experience exploring architecture, light and storytelling.', startsAt: new Date(Date.now() + 107 * 86400000), price: 549, totalSeats: 180, availableSeats: 180, imageUrl: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-PAT-022', name: 'Patna Startup & Careers Fair', venue: 'Gyan Bhawan, Patna', category: 'Networking', description: 'Connect with employers, startups and mentors across growing industries.', startsAt: new Date(Date.now() + 112 * 86400000), price: 499, totalSeats: 800, availableSeats: 800, imageUrl: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-GUW-023', name: 'Guwahati Brahmaputra Music Evening', venue: 'Brahmaputra Riverfront, Guwahati', category: 'Concert', description: 'An outdoor music evening featuring regional artists and acoustic performances.', startsAt: new Date(Date.now() + 117 * 86400000), price: 899, totalSeats: 600, availableSeats: 600, imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80' },
    { code: 'EVT-DEH-024', name: 'Dehradun Adventure Expo', venue: 'Parade Ground, Dehradun', category: 'Sports', description: 'Meet adventure operators and explore trekking, cycling and outdoor experiences.', startsAt: new Date(Date.now() + 122 * 86400000), price: 599, totalSeats: 700, availableSeats: 700, imageUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=80' },
  ];

  for (const event of events) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: {},
      create: event,
    });
  }

  console.log(`Seed complete: ${events.length} demo events available across Indian cities.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
