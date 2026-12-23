'use client';
import React, { useState, useRef } from 'react';
import DatePicker from './DatePicker';
import { trackEvent } from '../Analytics';
import { EnquiryError, SpamTrap } from '../EnquiryFormParts';
import { submitEnquiry } from '@/lib/enquiries/submit';

import { EmailLink, EmailText } from '@/components/EmailAddress';
export default function ContactMain() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    eventType: '',
    date: '',
    city: '',
    vision: '',
    extra_note: ''
  });

  const [errors, setErrors] = useState({
    name: false,
    email: false,
    phone: false,
    city: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [sendFailed, setSendFailed] = useState(false);

  const isSubmittingRef = useRef(false);

  const eventTypes = [
    'Social / Wedding',
    'Corporate Event',
    'Government / National',
    'Product Launch',
    'Spiritual Gathering',
    'Sports & Entertainment',
    'Technical Partnership',
    'Other'
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: false }));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setSubmitted(false);
    setSubmitError('');
    setSendFailed(false);

    const newErrors = {
      name: !formData.name.trim(),
      email: false,
      phone: formData.phone.replace(/\D/g, '').length < 10,
      city: !formData.city.trim()
    };

    setErrors(newErrors);

    if (newErrors.name || newErrors.phone || newErrors.city) {
      setSubmitError('Please fill in your name, a 10-digit phone number and your city.');
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      await submitEnquiry(formData);
      trackEvent('generate_lead', { form: 'contact_page', event_type: formData.eventType || 'not_given' });
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        eventType: '',
        date: '',
        city: '',
        vision: '',
        extra_note: ''
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'An error occurred. Please try again.');
      setSendFailed(true);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section id="contact-main" className="p-0 bg-[#0d0d0d] border-t border-border/40">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-[2px] bg-border/20 overflow-hidden">

          {/* Left Form Column */}
          <div className="form-side bg-[#131313] p-8 md:p-16 fade-up">
            <div className="form-header mb-12">
              <div className="eyebrow text-[0.62rem] tracking-[0.4em] uppercase text-gold mb-3">
                Send an Enquiry
              </div>

              <h2 className="sec-title font-cormorant text-[clamp(2rem,4vw,3.2rem)] font-light text-text mb-4 leading-tight">
                Connect <span className="text-gold italic">With Us</span>
              </h2>

              <p className="sec-body text-[0.82rem] text-white/90 leading-[1.8] font-sans">
                Fill in the details below and our team will get back to you within 24 hours.
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="relative flex flex-col gap-5">
              <SpamTrap value={formData.extra_note} onChange={(v) => handleInputChange('extra_note', v)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-name" className="text-[0.65rem] tracking-[0.18em] uppercase text-text-muted font-sans font-medium">
                    Full Name <span className="text-gold ml-0.5">*</span>
                  </label>

                  <input
                    type="text"
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    aria-invalid={errors.name}
                    placeholder="Your full name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="form-input bg-dark-3 border text-text px-5 py-3.5 font-sans text-[0.85rem] rounded-[2px] outline-none transition-all w-full"
                    style={{
                      borderColor: errors.name ? 'rgba(201,168,76,0.5)' : 'rgba(201,168,76,0.1)'
                    }}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-email" className="text-[0.65rem] tracking-[0.18em] uppercase text-text-muted font-sans font-medium">
                    Email <span className="text-text-muted/70 normal-case tracking-normal">(optional)</span>
                  </label>

                  <input
                    type="email"
                    id="contact-email"
                    name="email"
                    autoComplete="email"
                    placeholder="your@gmail.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="form-input bg-dark-3 border text-text px-5 py-3.5 font-sans text-[0.85rem] rounded-[2px] outline-none transition-all w-full"
                    style={{
                      borderColor: errors.email ? 'rgba(201,168,76,0.5)' : 'rgba(201,168,76,0.1)'
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-phone" className="text-[0.65rem] tracking-[0.18em] uppercase text-text-muted font-sans font-medium">
                    WhatsApp / Phone <span className="text-gold ml-0.5">*</span>
                  </label>

                  <input
                    type="tel"
                    id="contact-phone"
                    name="phone"
                    autoComplete="tel"
                    aria-invalid={errors.phone}
                    placeholder="Your 10-digit number"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="form-input bg-dark-3 border text-text px-5 py-3.5 font-sans text-[0.85rem] rounded-[2px] outline-none transition-all w-full"
                    style={{
                      borderColor: errors.phone ? 'rgba(201,168,76,0.5)' : 'rgba(201,168,76,0.1)'
                    }}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-event" className="text-[0.65rem] tracking-[0.18em] uppercase text-text-muted font-sans font-medium">
                    Event Type
                  </label>

                  <select
                    id="contact-event"
                    value={formData.eventType}
                    onChange={(e) => handleInputChange('eventType', e.target.value)}
                    style={{ colorScheme: 'dark' }}
                    className={`form-input bg-dark-3 border border-gold/10 px-4 py-3.5 font-sans text-[0.85rem] rounded-[2px] outline-none transition-all w-full ${formData.eventType ? 'text-text' : 'text-text/60'}`}
                  >
                    <option value="">Select event type</option>
                    {eventTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <span id="contact-date-label" className="text-[0.65rem] tracking-[0.18em] uppercase text-text-muted font-sans font-medium">
                    Preferred Event Date
                  </span>

                  <DatePicker
                    value={formData.date}
                    onChange={(date) => handleInputChange('date', date)}
                    placeholder="dd/mm/yyyy"
                    labelledBy="contact-date-label"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-city" className="text-[0.65rem] tracking-[0.18em] uppercase text-text-muted font-sans font-medium">
                    City <span className="text-gold ml-0.5">*</span>
                  </label>

                  <input
                    type="text"
                    id="contact-city"
                    name="city"
                    aria-invalid={errors.city}
                    placeholder="Event city"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="form-input bg-dark-3 border text-text px-5 py-3.5 font-sans text-[0.85rem] rounded-[2px] outline-none transition-all w-full"
                    style={{
                      borderColor: errors.city ? 'rgba(201,168,76,0.5)' : 'rgba(201,168,76,0.1)'
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="contact-vision" className="text-[0.65rem] tracking-[0.18em] uppercase text-text-muted font-sans font-medium">
                  Anything Else? <span className="text-text-muted/70 normal-case tracking-normal">(optional)</span>
                </label>

                <textarea
                  id="contact-vision"
                  name="vision"
                  placeholder="Venue, guest count, names or logo for the sky, budget range, ideas…"
                  value={formData.vision}
                  onChange={(e) => handleInputChange('vision', e.target.value)}
                  className="form-textarea bg-dark-3 border border-gold/10 text-text px-5 py-3.5 font-sans text-[0.85rem] rounded-[2px] outline-none transition-all w-full resize-y min-h-[130px] leading-relaxed"
                />
              </div>

              {submitError && <EnquiryError message={submitError} offerContact={sendFailed} fields={formData} />}
              {submitted && (
                <div role="status" className="text-gold text-[0.85rem] bg-gold/10 border border-gold/40 p-3.5 rounded-[2px] leading-relaxed font-sans">
                  Thank you, we have your enquiry. Our team will call or WhatsApp you on the number you gave.
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="form-submit bg-gold hover:bg-gold-light text-black font-semibold py-4 px-8 text-[0.75rem] tracking-[0.18em] uppercase rounded-[2px] transition-all duration-300 hover:-translate-y-0.5 block cursor-none border-none text-center flex items-center justify-center gap-3 w-full mt-2 disabled:opacity-50 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.8]">
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                    Send Message
                  </>
                )}
              </button>

              <p className="form-note text-[0.68rem] text-text-muted text-center mt-2 tracking-wide font-sans">
                We respond within 24 hours · <EmailText />
              </p>
            </form>
          </div>

          {/* Right Info Column */}
          <div className="info-side bg-[#0d0d0d] flex flex-col justify-between">
            <div className="info-top p-8 md:p-16 flex flex-col gap-0 fade-up">
              <div className="form-header mb-10">
                <div className="eyebrow text-[0.62rem] tracking-[0.4em] uppercase text-gold mb-3">
                  Contact Details
                </div>
                <h2 className="sec-title font-cormorant text-[clamp(2rem,4vw,3.2rem)] font-light text-text leading-tight mb-0">
                  Get in <span className="text-gold italic">Touch</span>
                </h2>
              </div>

              {/* Phone info block */}
              <div className="info-block py-8 border-b border-gold/5 flex gap-6 items-start hover:bg-transparent">
                <div className="info-icon w-11 h-11 border border-gold/20 hover:border-gold/50 hover:bg-gold/5 transition-all duration-300 rounded-[2px] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-gold stroke-[1.4]">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6 6l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>
                <div className="info-content">
                  <div className="info-label text-[0.6rem] tracking-[0.3em] uppercase text-gold-dim mb-1.5 font-sans">
                    Phone
                  </div>
                  <div className="info-val font-sans text-[0.95rem] text-white/90 leading-normal">
                    <a href="tel:+918238220357" className="hover:text-gold transition-colors">+91 82382 20357</a>
                  </div>
                  <div className="info-val font-sans text-[0.95rem] text-white/90 leading-normal mb-1">
                    <a href="tel:+918238220347" className="hover:text-gold transition-colors">+91 82382 20347</a>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <a href="tel:+918238220357" className="info-link inline-flex items-center gap-1.5 text-[0.66rem] tracking-[0.16em] uppercase text-gold-dim hover:text-gold transition-all duration-300 font-sans">
                      Call Now →
                    </a>
                    <span className="text-gold-dim/40 text-[0.66rem]">·</span>
                    <a href="https://wa.me/918238220357?text=Hi%20Flybit%2C%20I%27d%20like%20a%20quote%20for%20a%20drone%20show.%0ACity%3A%20%0ADate%3A%20" target="_blank" rel="noopener noreferrer" className="info-link inline-flex items-center gap-1.5 text-[0.66rem] tracking-[0.16em] uppercase text-gold-dim hover:text-gold transition-all duration-300 font-sans">
                      WhatsApp →
                    </a>
                  </div>
                </div>
              </div>

              {/* Email info block */}
              <div className="info-block py-8 border-b border-gold/5 flex gap-6 items-start hover:bg-transparent">
                <div className="info-icon w-11 h-11 border border-gold/20 hover:border-gold/50 hover:bg-gold/5 transition-all duration-300 rounded-[2px] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-gold stroke-[1.4]">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <div className="info-content">
                  <div className="info-label text-[0.6rem] tracking-[0.3em] uppercase text-gold-dim mb-1.5 font-sans">
                    Email
                  </div>
                  <div className="info-val font-sans text-[0.95rem] text-white/90 leading-normal mb-1">
                    <EmailText />
                  </div>
                  <EmailLink className="info-link inline-flex items-center gap-1.5 text-[0.66rem] tracking-[0.16em] uppercase text-gold-dim hover:text-gold transition-all duration-300 font-sans mt-2" label="Send Email →" />
                </div>
              </div>

              {/* Head office block */}
              <div className="info-block py-8 border-b border-gold/5 last:border-b-0 flex gap-6 items-start hover:bg-transparent">
                <div className="info-icon w-11 h-11 border border-gold/20 hover:border-gold/50 hover:bg-gold/5 transition-all duration-300 rounded-[2px] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-gold stroke-[1.4]">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div className="info-content">
                  <div className="info-label text-[0.6rem] tracking-[0.3em] uppercase text-gold-dim mb-1.5 font-sans">
                    Address
                  </div>
                  <p className="info-sub text-[0.78rem] text-white/90 leading-[1.7] max-w-[280px] font-sans">
                    511, Satyamev Eminence, Science City Road, Sola, Ahmedabad 380060
                  </p>
                  <a
                    href="https://maps.google.com/?q=Satyamev+Eminence+Science+City+Road+Ahmedabad"
                    target="_blank"
                    rel="noreferrer"
                    className="info-link inline-flex items-center gap-1.5 text-[0.66rem] tracking-[0.16em] uppercase text-gold-dim hover:text-gold transition-all duration-300 font-sans mt-2"
                  >
                    Get Directions →
                  </a>
                </div>
              </div>

              {/* Social Link block */}
              <div className="pt-7 border-t border-gold/5">
                <div className="info-label text-[0.6rem] tracking-[0.3em] uppercase text-gold-dim mb-4 font-sans">
                  Follow Us
                </div>

                <div className="flex gap-3 flex-wrap">
                  <a
                    href="https://www.instagram.com/flybitdynamics"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soc-btn flex items-center gap-2.5 px-5 py-2.5 border border-gold/12 hover:border-gold/40 text-white/90 hover:text-gold text-[0.72rem] tracking-[0.1em] rounded-[2px] transition-all duration-300 font-sans"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.5]">
                      <rect x="2" y="2" width="20" height="20" rx="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                    Instagram
                  </a>

                  <a
                    href="https://www.youtube.com/@FlybitDynamics"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soc-btn flex items-center gap-2.5 px-5 py-2.5 border border-gold/12 hover:border-gold/40 text-white/90 hover:text-gold text-[0.72rem] tracking-[0.1em] rounded-[2px] transition-all duration-300 font-sans"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.5]">
                      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.95C5.12 20 12 20 12 20s6.88 0 8.59-.47a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
                      <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" />
                    </svg>
                    YouTube
                  </a>

                  <a
                    href="https://www.linkedin.com/company/flybitdynamics/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soc-btn flex items-center gap-2.5 px-5 py-2.5 border border-gold/12 hover:border-gold/40 text-white/90 hover:text-gold text-[0.72rem] tracking-[0.1em] rounded-[2px] transition-all duration-300 font-sans"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.5]">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect x="2" y="9" width="4" height="12" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                    LinkedIn
                  </a>

                  <a
                    href="https://www.facebook.com/flybitdynamics/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soc-btn flex items-center gap-2.5 px-5 py-2.5 border border-gold/12 hover:border-gold/40 text-white/90 hover:text-gold text-[0.72rem] tracking-[0.1em] rounded-[2px] transition-all duration-300 font-sans"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.5]">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                    Facebook
                  </a>

                  <a
                    href="https://x.com/flybitdynamics"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soc-btn flex items-center gap-2.5 px-5 py-2.5 border border-gold/12 hover:border-gold/40 text-white/90 hover:text-gold text-[0.72rem] tracking-[0.1em] rounded-[2px] transition-all duration-300 font-sans"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    X
                  </a>
                </div>
              </div>
            </div>
            {/* Bottom animated telemetry coordinates indicator removed */}
          </div>

        </div>
      </section>
    </>
  );
}
