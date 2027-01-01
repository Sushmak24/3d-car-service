import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Car,
  CheckCircle2,
  Info,
  Mail,
  Phone,
  Shield,
  User,
  Wrench,
} from 'lucide-react';
import { SERVICES_DATA, VEHICLE_MODELS } from '../data/autoverseData';
import {
  isSupabaseConfigured,
  saveBookingForDemoStatus,
  submitServiceBooking,
} from '../services/bookingService';

export default function BookingSection({ preselectedService, selectedColor }) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    vehicle: VEHICLE_MODELS[0],
    service: SERVICES_DATA[0].title,
    date: '',
    notes: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [statusSaveError, setStatusSaveError] = useState('');

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const digits = formData.phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      nextErrors.phone = 'Please enter a valid contact phone number (7–15 digits).';
    }
    if (!formData.vehicle) {
      nextErrors.vehicle = 'Please select your vehicle model.';
    }
    if (!formData.service) {
      nextErrors.service = 'Please select a studio service.';
    }
    if (!formData.date) {
      nextErrors.date = 'Please choose a preferred appointment date.';
    } else if (formData.date < todayStr) {
      nextErrors.date = 'Preferred date cannot be in the past.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await submitServiceBooking({
        ...formData,
        finish: selectedColor.name,
      });
      setConfirmation(result);
      try {
        saveBookingForDemoStatus(result);
        setStatusSaveError('');
      } catch {
        setStatusSaveError('Booking confirmed, but this browser could not save it for demo status lookup.');
      }
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setConfirmation(null);
    setStatusSaveError('');
    setFormData({
      name: '',
      email: '',
      phone: '',
      vehicle: VEHICLE_MODELS[0],
      service: preselectedService || SERVICES_DATA[0].title,
      date: '',
      notes: '',
    });
    setErrors({});
  };

  return (
    <section
      id="booking"
      className="relative py-16 scroll-mt-20 sm:scroll-mt-24 container-studio z-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Info Column */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] text-[#D7192F] uppercase mb-2">
              <span className="w-8 h-[1px] bg-[#D7192F]" />
              <span>Private Studio Appointment</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F1EA] tracking-tight">
              BOOK YOUR BAY
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#B8B0A7] leading-relaxed">
              Reserve dedicated studio bay time with our master technicians. Your active 3D paint
              specification (<span className="text-[#F5F1EA] font-semibold">{selectedColor.name}</span>)
              is attached to your appointment profile.
            </p>
          </div>

          <div className="bg-[#1E1B19] rounded-3xl p-6 space-y-4 border border-[#F5F1EA]/10 shadow-sm">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-[#D7192F] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#F5F1EA]">Climate-Controlled Bays</h3>
                <p className="text-xs text-[#B8B0A7] mt-1 leading-relaxed">
                  22°C humidity-regulated curing environment for ceramic coatings and optical paint correction.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-3 border-t border-[#F5F1EA]/10">
              <Info className="w-5 h-5 text-[#D7192F] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#F5F1EA]">
                  {isSupabaseConfigured ? 'Supabase Cloud Sync Active' : 'Frontend Demonstration Mode'}
                </h3>
                <p className="text-xs text-[#B8B0A7] mt-1 leading-relaxed">
                  {isSupabaseConfigured
                    ? 'Appointments are persisted directly to your configured Supabase service_bookings table.'
                    : 'No external database is connected in this demo. Submitting validates all inputs locally and displays a studio confirmation dossier.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form / Confirmation Card */}
        <div className="lg:col-span-7 bg-[#1E1B19] rounded-3xl p-6 sm:p-8 border border-[#F5F1EA]/10 shadow-[0_14px_36px_rgba(0,0,0,0.28)]">
          {confirmation ? (
            <div className="py-4 text-center sm:text-left">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#D7192F]/10 border border-[#D7192F]/25 text-[#D7192F] mb-4">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div className="inline-block sm:ml-4 align-middle px-3 py-1 rounded-full bg-[#121110] border border-[#F5F1EA]/10 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D7192F]">
                {confirmation.mode === 'supabase' ? 'Database Confirmed' : 'Demo Confirmed'}
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F1EA] mt-2">
                RESERVATION REGISTERED
              </h3>
              <p className="mt-2 text-sm text-[#B8B0A7]">
                Reference ID:{' '}
                <span className="font-tech text-[#F5F1EA] font-bold tracking-wider">
                  {confirmation.referenceId}
                </span>
              </p>
              {statusSaveError && (
                <p className="mt-2 text-sm text-[#D7192F]" role="alert">
                  {statusSaveError}
                </p>
              )}
              <p className="mt-2 text-xs text-[#B8B0A7]">
                Demo status lookup is available in the Status section using this reference ID.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {[
                  { label: 'Client', value: confirmation.payload.name },
                  { label: 'Contact', value: `${confirmation.payload.email} • ${confirmation.payload.phone}` },
                  { label: 'Vehicle', value: confirmation.payload.vehicle },
                  { label: 'Service', value: confirmation.payload.service },
                  { label: 'Preferred Date', value: confirmation.payload.date },
                  { label: '3D Paint Finish', value: confirmation.payload.finish },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 rounded-2xl bg-[#121110] border border-[#F5F1EA]/10"
                  >
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#B8B0A7]">
                      {item.label}
                    </span>
                    <span className="block text-sm text-[#F5F1EA] font-semibold mt-0.5 break-words">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              {confirmation.payload.notes && (
                <div className="mt-3 p-3.5 rounded-2xl bg-[#121110] border border-[#F5F1EA]/10 text-left">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#B8B0A7]">
                    Additional Requirements
                  </span>
                  <span className="block text-sm text-[#F5F1EA] mt-0.5">
                    {confirmation.payload.notes}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleResetForm}
                className="btn-luxury mt-6 px-6 py-3 rounded-full bg-[#D7192F] hover:bg-[#B81427] text-[#F5F1EA] text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
              >
                Book Another Appointment
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5F1EA] mb-2"
                  >
                    <User className="w-3.5 h-3.5 text-[#D7192F]" />
                    <span>Customer Name</span>
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full px-4 py-3 rounded-xl bg-[#121110] border border-[#F5F1EA]/15 text-sm text-[#F5F1EA] placeholder-[#B8B0A7] focus:outline-none focus:border-[#D7192F] transition-colors"
                  />
                  {errors.name && <p className="mt-1.5 text-xs text-[#D7192F] font-medium">{errors.name}</p>}
                </div>

                <div>
                  <label
                    htmlFor="booking-email"
                    className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5F1EA] mb-2"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#D7192F]" />
                    <span>Email Address</span>
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="alex@autoverse.studio"
                    className="w-full px-4 py-3 rounded-xl bg-[#121110] border border-[#F5F1EA]/15 text-sm text-[#F5F1EA] placeholder-[#B8B0A7] focus:outline-none focus:border-[#D7192F] transition-colors"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-[#D7192F] font-medium">{errors.email}</p>}
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5F1EA] mb-2"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#D7192F]" />
                    <span>Phone Number</span>
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-3 rounded-xl bg-[#121110] border border-[#F5F1EA]/15 text-sm text-[#F5F1EA] placeholder-[#B8B0A7] focus:outline-none focus:border-[#D7192F] transition-colors"
                  />
                  {errors.phone && <p className="mt-1.5 text-xs text-[#D7192F] font-medium">{errors.phone}</p>}
                </div>

                <div>
                  <label
                    htmlFor="booking-date"
                    className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5F1EA] mb-2"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#D7192F]" />
                    <span>Preferred Date</span>
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={todayStr}
                    value={formData.date}
                    onChange={(e) => handleChange('date', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#121110] border border-[#F5F1EA]/15 text-sm text-[#F5F1EA] focus:outline-none focus:border-[#D7192F] transition-colors [color-scheme:dark]"
                  />
                  {errors.date && <p className="mt-1.5 text-xs text-[#D7192F] font-medium">{errors.date}</p>}
                </div>

                <div>
                  <label
                    htmlFor="booking-vehicle"
                    className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5F1EA] mb-2"
                  >
                    <Car className="w-3.5 h-3.5 text-[#D7192F]" />
                    <span>Select Vehicle</span>
                  </label>
                  <select
                    id="booking-vehicle"
                    value={formData.vehicle}
                    onChange={(e) => handleChange('vehicle', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#121110] border border-[#F5F1EA]/15 text-sm text-[#F5F1EA] focus:outline-none focus:border-[#D7192F] transition-colors"
                  >
                    {VEHICLE_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                  {errors.vehicle && (
                    <p className="mt-1.5 text-xs text-[#D7192F] font-medium">{errors.vehicle}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-service"
                    className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5F1EA] mb-2"
                  >
                    <Wrench className="w-3.5 h-3.5 text-[#D7192F]" />
                    <span>Select Service</span>
                  </label>
                  <select
                    id="booking-service"
                    value={formData.service}
                    onChange={(e) => handleChange('service', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#121110] border border-[#F5F1EA]/15 text-sm text-[#F5F1EA] focus:outline-none focus:border-[#D7192F] transition-colors"
                  >
                    {SERVICES_DATA.map((srv) => (
                      <option key={srv.id} value={srv.title}>
                        {srv.title} ({srv.startingPrice})
                      </option>
                    ))}
                  </select>
                  {errors.service && (
                    <p className="mt-1.5 text-xs text-[#D7192F] font-medium">{errors.service}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5F1EA] mb-2"
                >
                  Additional Requirements
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Specify pickup preferences, brake feel notes, or paint focus areas..."
                  className="w-full px-4 py-3 rounded-xl bg-[#121110] border border-[#F5F1EA]/15 text-sm text-[#F5F1EA] placeholder-[#B8B0A7] focus:outline-none focus:border-[#D7192F] transition-colors resize-none"
                />
              </div>

              {submitError && (
                <p className="text-xs text-[#D7192F] bg-[#D7192F]/10 border border-[#D7192F]/30 rounded-xl px-4 py-2.5">
                  {submitError}
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-[11px] text-[#B8B0A7]">
                  Demo booking confirmation • No payment charged online
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-luxury px-8 py-3.5 rounded-full bg-[#D7192F] hover:bg-[#B81427] disabled:opacity-60 text-[#F5F1EA] text-xs font-semibold tracking-[0.2em] uppercase shadow-[0_8px_24px_rgba(215,25,47,0.28)] cursor-pointer"
                >
                  {submitting ? 'Confirming Bay...' : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
