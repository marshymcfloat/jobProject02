import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ContactSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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

  return (
    <section id="contact" ref={sectionRef} className="section-spacing">
      <div className="max-w-site mx-auto section-padding">
        <div className="lg:grid lg:grid-cols-12 gap-12 lg:gap-20">
          {/* Left — contact info */}
          <div className="lg:col-span-5 mb-12 lg:mb-0 reveal-item">
            <div className="flex items-center gap-3 mb-6">
              <span className="block w-8 h-px bg-primary" />
              <span className="font-display text-xs uppercase tracking-[0.25em] text-primary">
                Contact
              </span>
            </div>

            <h2
              className="font-display font-700 uppercase leading-[0.95] text-foreground mb-8"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 3.5rem)' }}
            >
              Get in Touch
            </h2>

            <p className="font-body text-base text-secondary-foreground leading-relaxed mb-10 max-w-md">
              Have a rental need or want to know more about our services? 
              Reach out to us — we are happy to assist.
            </p>

            <div className="space-y-6">
              <div>
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground block mb-2">
                  Phone
                </span>
                <a href="tel:+4791248032" className="font-body text-lg text-foreground hover:text-primary transition-colors">
                  +47 912 48 032
                </a>
              </div>
              <div>
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground block mb-2">
                  Address
                </span>
                <p className="font-body text-base text-foreground">
                  Singusdalsveien 95<br />
                  3750 Drangedal, Norway
                </p>
              </div>
              <div>
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground block mb-2">
                  Organization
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
                  <h3 className="font-display text-xl uppercase tracking-wide text-foreground mb-2">
                    Message Sent
                  </h3>
                  <p className="font-body text-sm text-secondary-foreground">
                    Thank you for your inquiry. We will get back to you soon.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="font-display text-xs uppercase tracking-[0.15em] text-muted-foreground block mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full bg-secondary border border-subtle px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="font-display text-xs uppercase tracking-[0.15em] text-muted-foreground block mb-2">
                      Phone or Email
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full bg-secondary border border-subtle px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                      placeholder="How can we reach you?"
                    />
                  </div>
                  <div>
                    <label className="font-display text-xs uppercase tracking-[0.15em] text-muted-foreground block mb-2">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      className="w-full bg-secondary border border-subtle px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors resize-none"
                      placeholder="Tell us about your rental needs"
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
                    <span className="font-body text-xs text-muted-foreground leading-relaxed">
                      I agree to be contacted regarding my inquiry and understand that my submitted 
                      information will be used only for responding to this request.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={!consent}
                    className={`w-full font-display text-sm uppercase tracking-widest py-4 transition-all duration-300 ${
                      consent
                        ? 'bg-accent text-accent-foreground hover:bg-accent/90'
                        : 'bg-secondary text-muted-foreground cursor-not-allowed'
                    }`}
                  >
                    Send Inquiry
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
