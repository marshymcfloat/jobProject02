import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTranslation } from 'react-i18next';

gsap.registerPlugin(ScrollTrigger);

const ContactSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const serviceDropdownRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  // Close service dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (serviceDropdownRef.current && !serviceDropdownRef.current.contains(e.target as Node)) {
        setServiceOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!sectionRef.current) return;
    const els = sectionRef.current.querySelectorAll('.reveal-item');
    const tweens: gsap.core.Tween[] = [];
    els.forEach((el) => {
      tweens.push(gsap.fromTo(el, { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      }));
    });
    return () => tweens.forEach(t => t.kill());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) return;
    setSubmitted(true);
  };

  const serviceOptions = [
    { key: 'vehicleRental', label: t('contact.form.vehicleRental') },
    { key: 'lightMotorVehicles', label: t('contact.form.lightMotorVehicles') },
    { key: 'machineRental', label: t('contact.form.machineRental') },
    { key: 'equipmentRental', label: t('contact.form.equipmentRental') },
    { key: 'generalInquiry', label: t('contact.form.generalInquiry') },
  ];

  return (
    <section id="contact" ref={sectionRef} className="section-spacing">
      <div className="max-w-site mx-auto section-padding">
        <div className="lg:grid lg:grid-cols-12 gap-12 lg:gap-20">
          {/* Left — contact info */}
          <div className="lg:col-span-5 mb-12 lg:mb-0 reveal-item">
            <div className="flex items-center gap-3 mb-6">
              <span className="block w-8 h-px bg-primary" />
              <span className="font-display text-sm font-semibold tracking-wide text-primary">
                {t('contact.label')}
              </span>
            </div>

            <h2
              className="font-display font-700 uppercase leading-[0.95] text-foreground mb-8"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 3.5rem)' }}
            >
              {t('contact.heading')}
            </h2>

            <p className="font-body text-base text-secondary-foreground leading-relaxed mb-10 max-w-md">
              {t('contact.description')}
            </p>

            <div className="space-y-6">
              <div>
                <span className="font-display text-sm font-medium tracking-normal text-muted-foreground block mb-2">
                  {t('contact.phone')}
                </span>
                <a href="tel:+4791248032" className="font-body text-lg text-foreground hover:text-primary transition-colors">
                  +47 912 48 032
                </a>
              </div>
              <div>
                <span className="font-display text-sm font-medium tracking-normal text-muted-foreground block mb-2">
                  {t('contact.address')}
                </span>
                <p className="font-body text-base text-foreground">
                  Singusdalsveien 95<br />
                  3750 Drangedal, Norway
                </p>
              </div>
              <div>
                <span className="font-display text-sm font-medium tracking-normal text-muted-foreground block mb-2">
                  {t('contact.organization')}
                </span>
                <p className="font-body text-base text-foreground">
                  AK Anleggstjenester AS<br />
                  <span className="text-secondary-foreground">Org. nr. 923 077 634</span>
                </p>
              </div>
            </div>
          </div>

          {/* Right — form */}
          <div className="lg:col-span-7 reveal-item">
            <div className="bg-card border border-subtle p-6 lg:p-10">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 border border-primary mx-auto mb-4 flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 20 20">
                      <path d="M5 10l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <h3 className="font-display text-xl font-bold tracking-normal text-foreground mb-2">
                    {t('contact.form.successTitle')}
                  </h3>
                  <p className="font-body text-sm text-secondary-foreground">
                    {t('contact.form.successMessage')}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="font-display text-sm font-medium tracking-normal text-muted-foreground block mb-2">
                      {t('contact.form.name')}
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full bg-secondary border border-subtle px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder={t('contact.form.namePlaceholder')}
                    />
                  </div>
                  <div>
                    <label className="font-display text-sm font-medium tracking-normal text-muted-foreground block mb-2">
                      {t('contact.form.phoneOrEmail')}
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full bg-secondary border border-subtle px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder={t('contact.form.phoneOrEmailPlaceholder')}
                    />
                  </div>
                  {/* Service select */}
                  <div>
                    <label className="font-display text-sm font-medium tracking-normal text-muted-foreground block mb-2">
                      {t('contact.form.service')}
                    </label>
                    <div ref={serviceDropdownRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setServiceOpen(!serviceOpen)}
                        className="w-full bg-secondary border border-subtle px-4 py-3 font-body text-sm text-left flex items-center justify-between transition-colors focus:outline-none focus:border-primary/50 cursor-pointer"
                      >
                        <span className={selectedService ? 'text-foreground' : 'text-muted-foreground'}>
                          {selectedService || t('contact.form.selectService')}
                        </span>
                        <svg
                          className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${serviceOpen ? 'rotate-180' : ''}`}
                          fill="none" viewBox="0 0 16 16"
                        >
                          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      {serviceOpen && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-subtle z-20 py-1">
                          {serviceOptions.map((option) => (
                            <button
                              key={option.key}
                              type="button"
                              onClick={() => { setSelectedService(option.label); setServiceOpen(false); }}
                              className={`block w-full text-left px-4 py-2.5 font-body text-sm transition-all duration-200 cursor-pointer ${
                                selectedService === option.label
                                  ? 'bg-accent text-white'
                                  : 'text-secondary-foreground hover:bg-accent hover:text-white'
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="font-display text-sm font-medium tracking-normal text-muted-foreground block mb-2">
                      {t('contact.form.message')}
                    </label>
                    <textarea
                      required
                      rows={4}
                      className="w-full bg-secondary border border-subtle px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors resize-none"
                      placeholder={t('contact.form.messagePlaceholder')}
                    />
                  </div>

                  {/* Consent checkbox */}
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="flex-shrink-0 mt-0.5">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        className={`w-5 h-5 border flex items-center justify-center transition-all duration-200 ${
                          consent
                            ? 'bg-primary border-primary'
                            : 'border-subtle group-hover:border-primary/40'
                        }`}
                      >
                        {consent && (
                          <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 12 12">
                            <path d="M3 6l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="font-body text-sm font-medium text-muted-foreground leading-relaxed">
                      {t('contact.form.consent')}
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={!consent}
                    className={`w-full font-display text-sm font-bold tracking-wide py-4 transition-all duration-300 ${
                      consent
                        ? 'bg-accent text-accent-foreground hover:bg-accent/90'
                        : 'bg-secondary text-muted-foreground cursor-not-allowed'
                    }`}
                  >
                    {t('contact.form.send')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
