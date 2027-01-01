import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { findBookingForDemoStatus } from '../services/bookingService';

export default function StatusSection() {
  const [referenceId, setReferenceId] = useState('');
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState('');

  const handleLookup = (event) => {
    event.preventDefault();
    setMessage('');
    setBooking(null);
    if (!referenceId.trim()) {
      setMessage('Enter a booking reference ID to look up its demo status.');
      return;
    }

    try {
      const match = findBookingForDemoStatus(referenceId);
      if (match) {
        setBooking(match);
      } else {
        setMessage('No locally saved demo booking matches that reference ID.');
      }
    } catch {
      setMessage('Could not read saved demo bookings from this browser.');
    }
  };

  return (
    <section
      id="status"
      className="relative py-16 scroll-mt-20 sm:scroll-mt-24 container-studio z-10"
    >
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#F5F1EA]/10 bg-[#1E1B19] p-6 sm:p-8">
        <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D7192F]">
          Demo booking lookup
        </div>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#F5F1EA]">
          BOOKING STATUS
        </h2>
        <p className="mt-3 text-sm text-[#B8B0A7]">
          Enter the reference ID from your booking confirmation. Status is stored in this browser
          for demonstration only.
        </p>

        <form onSubmit={handleLookup} className="mt-6 flex flex-col sm:flex-row gap-3">
          <label htmlFor="status-reference" className="sr-only">
            Booking reference ID
          </label>
          <input
            id="status-reference"
            value={referenceId}
            onChange={(event) => setReferenceId(event.target.value)}
            placeholder="e.g. AV-DEMO-123456"
            className="min-w-0 flex-1 rounded-xl border border-[#F5F1EA]/15 bg-[#121110] px-4 py-3 text-sm text-[#F5F1EA] placeholder:text-[#B8B0A7] focus:border-[#D7192F] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D7192F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F1EA] transition-colors hover:bg-[#B81427]"
          >
            <Search className="h-4 w-4" />
            Check status
          </button>
        </form>

        {message && (
          <p className="mt-4 text-sm text-[#D7192F]" role="status">
            {message}
          </p>
        )}

        {booking && (
          <div className="mt-5 rounded-2xl border border-[#F5F1EA]/10 bg-[#121110] p-5" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-[#B8B0A7]">
                  Reference ID
                </div>
                <div className="mt-1 font-tech font-bold text-[#F5F1EA]">{booking.referenceId}</div>
              </div>
              <span className="rounded-full border border-[#D7192F]/35 bg-[#D7192F]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D7192F]">
                Demo • {booking.status}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-[#B8B0A7]">Service: </span>
                <span className="text-[#F5F1EA]">{booking.payload.service}</span>
              </div>
              <div>
                <span className="text-[#B8B0A7]">Preferred date: </span>
                <span className="text-[#F5F1EA]">{booking.payload.date}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
