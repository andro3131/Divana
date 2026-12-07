// Enkratni samodejni vpis dogodka za delavnico Čarobni zvok v bazo (brez admina).
// Če dogodek že obstaja, se ne zgodi nič. Po delavnici se klici lahko odstranijo.
import { db, Event, eq } from 'astro:db';
import { UNLIMITED_CAPACITY, WORKSHOP_ID_PREFIX } from './eventKind';

export const WORKSHOP_EVENT_ID = `${WORKSHOP_ID_PREFIX}carobni-zvok-2026-12`;

let ensured = false;

export async function ensureWorkshopEvent(): Promise<void> {
  if (ensured) return;
  try {
    const [existing] = await db.select({ id: Event.id }).from(Event).where(eq(Event.id, WORKSHOP_EVENT_ID));
    if (!existing) {
      await db.insert(Event).values({
        id: WORKSHOP_EVENT_ID,
        titleSl: 'Glasbena delavnica Čarobni zvok',
        titleEn: 'Čarobni zvok Music Workshop',
        descriptionSl: 'Glasbena urica za otroke ob spremljavi kitare – petje, ritem, igra in gibanje. Odprta za vse otroke.',
        descriptionEn: 'A music hour for children with guitar – singing, rhythm, play and movement. Open to all children.',
        date: new Date('2026-12-15T15:15:00+01:00'),
        location: 'Vrtec Deteljica, Mirna',
        price: 2000,
        onlinePrice: 2000,
        capacity: UNLIMITED_CAPACITY,
        isPublished: true,
        createdAt: new Date(),
      });
    }
    ensured = true;
  } catch (err) {
    // Hkratni prvi obisk lahko sproži podvojen vnos (primarni ključ) — takrat dogodek že obstaja
    console.error('ensureWorkshopEvent:', err);
  }
}
