/**
 * Booking Integration Layer
 *
 * Currently operates in Frontend Demonstration Mode when Supabase environment
 * variables are not configured. To enable live persistence:
 * 1. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
 * 2. Create a `service_bookings` table in Supabase matching the payload below
 * 3. Install `@supabase/supabase-js` and replace the fetch stub with supabase.from('service_bookings').insert(...)
 */

export const isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
);

const DEMO_BOOKINGS_STORAGE_KEY = 'autoverse_demo_bookings';

function generateReferenceId(prefix) {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()
      : Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomPart}`;
}

function readDemoBookings() {
  const stored = localStorage.getItem(DEMO_BOOKINGS_STORAGE_KEY);
  const bookings = stored ? JSON.parse(stored) : [];
  if (
    !Array.isArray(bookings) ||
    !bookings.every((booking) => booking && typeof booking.referenceId === 'string')
  ) {
    throw new Error('Saved demo booking data is invalid.');
  }
  return bookings;
}

export function saveBookingForDemoStatus(booking) {
  const bookings = readDemoBookings();
  const nextBookings = bookings.filter((item) => item.referenceId !== booking.referenceId);
  nextBookings.push({
    referenceId: booking.referenceId,
    status: 'Booking received',
    payload: booking.payload,
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem(DEMO_BOOKINGS_STORAGE_KEY, JSON.stringify(nextBookings));
}

export function findBookingForDemoStatus(referenceId) {
  const bookings = readDemoBookings();
  return bookings.find(
    (booking) => booking.referenceId.toLowerCase() === referenceId.trim().toLowerCase()
  ) || null;
}

export async function submitServiceBooking(bookingPayload) {
  if (isSupabaseConfigured) {
    const endpoint = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/service_bookings`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        customer_name: bookingPayload.name,
        email: bookingPayload.email,
        phone: bookingPayload.phone,
        vehicle: bookingPayload.vehicle,
        service: bookingPayload.service,
        preferred_date: bookingPayload.date,
        notes: bookingPayload.notes,
        selected_finish: bookingPayload.finish,
      }),
    });

    if (!response.ok) {
      throw new Error('Unable to save booking to Supabase.');
    }

    return {
      mode: 'supabase',
      referenceId: generateReferenceId('AV'),
      payload: bookingPayload,
    };
  }

  // Frontend Demonstration Mode (transparent local simulation)
  await new Promise((resolve) => setTimeout(resolve, 650));

  return {
    mode: 'demo',
    referenceId: generateReferenceId('AV-DEMO'),
    payload: bookingPayload,
  };
}
