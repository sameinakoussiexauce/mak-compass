/**
 * Mak Compass — GSAP & ScrollTrigger Animations
 * Smooth, restrained paper-cut entrance and scroll-driven motion.
 * Respects prefers-reduced-motion: reduce.
 */

(function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.MakAnimations = {
    revealResult: function noop() {}
  };

  if (prefersReducedMotion) {
    return;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.gsap === 'undefined') {
      return;
    }

    const { gsap, ScrollTrigger } = window;
    if (ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Section 1: Hero entrance timeline
    const heroTl = gsap.timeline({
      defaults: { ease: 'power3.out' }
    });

    heroTl
      .from('.hero__eyebrow', {
        y: 16,
        opacity: 0,
        duration: 0.55
      })
      .from('.hero__line', {
        yPercent: 105,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12
      }, '-=0.3')
      .from('.hero__subtitle', {
        y: 20,
        opacity: 0,
        duration: 0.65
      }, '-=0.45')
      .from('.hero__actions', {
        y: 16,
        opacity: 0,
        duration: 0.55
      }, '-=0.45');

    // Paper-cut isometric campus layers unfold in sequence
    heroTl
      .from('.hero-svg__map', {
        y: 28,
        scale: 0.94,
        opacity: 0,
        transformOrigin: '50% 60%',
        duration: 0.75
      }, 0.15)
      .from('.hero-svg__building-left', {
        y: 24,
        opacity: 0,
        duration: 0.6
      }, 0.35)
      .from('.hero-svg__building-right', {
        y: 24,
        opacity: 0,
        duration: 0.6
      }, 0.43)
      .from('.hero-svg__tower', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out'
      }, 0.45)
      .from('.hero-svg__fold', {
        scale: 0.75,
        opacity: 0,
        transformOrigin: '50% 50%',
        duration: 0.55
      }, 0.6)
      .from('.hero-svg__pin', {
        y: -26,
        opacity: 0,
        duration: 0.7,
        ease: 'back.out(1.4)'
      }, 0.7)
      .from('.hero-svg__pin-shadow', {
        scale: 0.4,
        opacity: 0,
        transformOrigin: '50% 50%',
        duration: 0.55
      }, 0.72);

    // Subtle ambient float on the hero map pin
    gsap.to('.hero-svg__pin', {
      y: -7,
      duration: 2.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 1.5
    });

    gsap.to('.hero-svg__pin-shadow', {
      scale: 0.84,
      opacity: 0.65,
      transformOrigin: '50% 50%',
      duration: 2.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 1.5
    });

    // Subtle scroll parallax on the hero illustration
    if (ScrollTrigger) {
      gsap.to('.hero-svg__tower', {
        y: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });

      gsap.to('.hero-svg__fold', {
        y: -26,
        rotation: 6,
        transformOrigin: '50% 50%',
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });

      // Section 2: Find My Way scroll reveal
      const findWayTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: '#find-my-way',
          start: 'top 78%',
          once: true
        }
      });

      findWayTl
        .from('#find-my-way .reveal-line', {
          yPercent: 105,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1
        })
        .from('.find-way__lead', {
          y: 16,
          opacity: 0,
          duration: 0.55
        }, '-=0.4')
        .from('.floorplan-svg__sheet', {
          y: 20,
          opacity: 0,
          duration: 0.55
        }, '-=0.35')
        .from('.floorplan-svg__rooms', {
          y: 18,
          opacity: 0,
          duration: 0.5
        }, '-=0.3')
        .from('.floorplan-svg__route', {
          opacity: 0,
          scale: 0.96,
          transformOrigin: '50% 50%',
          duration: 0.45
        }, '-=0.25')
        .from('#way-form', {
          y: 26,
          opacity: 0,
          duration: 0.65
        }, 0.15);

      // Section 4: Timetables scroll reveal
      const timetablesTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: '#timetables',
          start: 'top 78%',
          once: true
        }
      });

      timetablesTl
        .from('#timetables .reveal-line', {
          yPercent: 105,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1
        })
        .from('.timetables__lead', {
          y: 16,
          opacity: 0,
          duration: 0.55
        }, '-=0.4')
        .from('.timetable-svg__sheet', {
          y: 20,
          opacity: 0,
          duration: 0.55
        }, '-=0.35')
        .from('.timetable-svg__blocks polygon', {
          y: 14,
          opacity: 0,
          stagger: 0.08,
          duration: 0.45
        }, '-=0.3')
        .from('.timetables__card', {
          y: 26,
          opacity: 0,
          duration: 0.65
        }, 0.15);

      // Section 5: Ask Gemini scroll reveal
      const geminiTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: '#ask-gemini',
          start: 'top 78%',
          once: true
        }
      });

      geminiTl
        .from('#ask-gemini .reveal-line', {
          yPercent: 105,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1
        })
        .from('.ask-gemini__lead', {
          y: 16,
          opacity: 0,
          duration: 0.55
        }, '-=0.4')
        .from('.gemini-svg__base', {
          y: 20,
          opacity: 0,
          duration: 0.55
        }, '-=0.35')
        .from('.gemini-svg__cards', {
          y: 16,
          opacity: 0,
          duration: 0.5
        }, '-=0.3')
        .from('#chat-form', {
          y: 26,
          opacity: 0,
          duration: 0.65
        }, 0.15);
    }

    // Section 3: Result reveal (fade + slide up, mentor card slightly rotating into place)
    window.MakAnimations.revealResult = function revealResult() {
      const targets = [
        '#your-result .result__header',
        '#result-place-card',
        '#result-mentor-notice',
        '#result-mentor-card'
      ];
      gsap.killTweensOf(targets);

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' }
      });

      tl.fromTo(
        '#your-result .result__header',
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55 }
      )
        .fromTo(
          '#result-place-card',
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6 },
          '-=0.35'
        )
        .fromTo(
          '#result-mentor-notice',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45 },
          '-=0.4'
        )
        .fromTo(
          '#result-mentor-card',
          { y: 36, opacity: 0, rotation: -2.4 },
          { y: 0, opacity: 1, rotation: 0, duration: 0.72, clearProps: 'transform' },
          '-=0.4'
        );
    };
  });
})();
