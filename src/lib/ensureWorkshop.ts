// Enkratni samodejni vpis dogodka za delavnico Čarobni zvok v bazo (brez admina).
// Če dogodek že obstaja, se ne zgodi nič. Po delavnici se klici lahko odstranijo.
import { db, Event, eq } from 'astro:db';
import { UNLIMITED_CAPACITY, WORKSHOP_ID_PREFIX } from './eventKind';

export const WORKSHOP_EVENT_ID = `${WORKSHOP_ID_PREFIX}carobni-zvok-2026-12`;

const WORKSHOP_DESC_SL = 'Glasbena urica za otroke ob spremljavi kitare – petje, ritem, igra in gibanje. Odprta za otroke, stare od 4 do 6 let.';
const WORKSHOP_DESC_EN = 'A music hour for children with guitar – singing, rhythm, play and movement. Open to children aged 4 to 6.';

let ensured = false;

export async function ensureWorkshopEvent(): Promise<void> {
  if (ensured) return;
  try {
    const [existing] = await db
      .select({ id: Event.id, descriptionSl: Event.descriptionSl })
      .from(Event)
      .where(eq(Event.id, WORKSHOP_EVENT_ID));
    if (existing && existing.descriptionSl !== WORKSHOP_DESC_SL) {
      // Popravek besedila na že vpisanem dogodku (starost 4–6 let)
      await db
        .update(Event)
        .set({ descriptionSl: WORKSHOP_DESC_SL, descriptionEn: WORKSHOP_DESC_EN })
        .where(eq(Event.id, WORKSHOP_EVENT_ID));
    }
    if (!existing) {
      await db.insert(Event).values({
        id: WORKSHOP_EVENT_ID,
        titleSl: 'Glasbena delavnica Čarobni zvok',
        titleEn: 'Čarobni zvok Music Workshop',
        descriptionSl: WORKSHOP_DESC_SL,
        descriptionEn: WORKSHOP_DESC_EN,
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
