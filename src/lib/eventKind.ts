// Vrsta dogodka — brez spremembe sheme baze: delavnica ima ID s predpono »delavnica-«
// (nastavi se ob ustvarjanju v adminu). Vse ostalo so plesni večeri (cena na par).

export type EventKind = 'dance' | 'workshop';

export const WORKSHOP_ID_PREFIX = 'delavnica-';

export function eventKind(id: string): EventKind {
  return id.startsWith(WORKSHOP_ID_PREFIX) ? 'workshop' : 'dance';
}

type Labels = {
  unit: string; // »par« / »otrok«
  per: string; // »na par« / »na otroka«
  count: string; // oznaka polja za število
  reserve: string; // gumb na kartici
};

export const KIND_LABELS: Record<EventKind, Record<'sl' | 'en', Labels>> = {
  dance: {
    sl: { unit: 'par', per: 'na par', count: 'Število parov', reserve: 'Rezerviraj mesto' },
    en: { unit: 'couple', per: 'per couple', count: 'Number of couples', reserve: 'Reserve a spot' },
  },
  workshop: {
    sl: { unit: 'otroka', per: 'na otroka', count: 'Število otrok', reserve: 'Prijavi otroka' },
    en: { unit: 'child', per: 'per child', count: 'Number of children', reserve: 'Register a child' },
  },
};

// Količinski popust velja samo za plesne večere: 40 €/par za 2+ para
export const DANCE_DISCOUNT_PRICE = 4000;

export function unitPriceFor(kind: EventKind, basePrice: number, quantity: number): number {
  if (kind === 'dance' && quantity >= 2) return Math.min(basePrice, DANCE_DISCOUNT_PRICE);
  return basePrice;
}

/** Slovenska oblika »1 par / 2 para / 3 pari / 5 parov« oz. »1 otrok / 2 otroka / 3 otroci / 5 otrok« */
export function countLabelSl(kind: EventKind, n: number): string {
  if (kind === 'workshop') return n === 1 ? 'otrok' : n === 2 ? 'otroka' : n === 3 || n === 4 ? 'otroci' : 'otrok';
  return n === 1 ? 'par' : n === 2 ? 'para' : n === 3 || n === 4 ? 'pari' : 'parov';
}

// Časovni pas — strežnik na Vercelu teče v UTC, dogodki pa so v Sloveniji
export const TZ = 'Europe/Ljubljana';

/** »2026-12-15T15:15« (datetime-local iz admina) razumi kot ljubljanski čas */
export function parseLjubljanaLocal(value: string): Date {
  const asUtc = new Date(`${value}Z`);
  const tzName = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'shortOffset' })
    .formatToParts(asUtc)
    .find((p) => p.type === 'timeZoneName')?.value ?? 'GMT+1';
  const m = tzName.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  const offsetMin = m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 60;
  return new Date(asUtc.getTime() - offsetMin * 60_000);
}

// Kapaciteta ≥ 1000 pomeni »brez omejitve« — na strani se ne izpisuje števila prostih mest
export const UNLIMITED_CAPACITY = 1000;
export function isUnlimited(capacity: number): boolean {
  return capacity >= UNLIMITED_CAPACITY;
}
