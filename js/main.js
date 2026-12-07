/**
 * Mak Compass — Main Application Logic
 * Loads campus data from data/data.json and wires section interactions.
 */

(function initApp() {
  const state = {
    data: null
  };

  function getRefs() {
    return {
      heroCta: document.getElementById('hero-cta'),
      form: document.getElementById('way-form'),
      yearSelect: document.getElementById('year-select'),
      collegeSelect: document.getElementById('college-select'),
      programmeSelect: document.getElementById('programme-select'),
      feedback: document.getElementById('way-form-feedback'),
      resultSection: document.getElementById('your-result'),
      resultSummary: document.getElementById('result-summary'),
      resultCollegeShort: document.getElementById('result-college-short'),
      resultCollegeName: document.getElementById('result-college-name'),
      resultMapsBtn: document.getElementById('result-maps-btn'),
      resultMapsFallback: document.getElementById('result-maps-fallback'),
      resultMentorNotice: document.getElementById('result-mentor-notice'),
      mentorName: document.getElementById('mentor-name'),
      mentorProgramme: document.getElementById('mentor-programme'),
      mentorCollegePill: document.getElementById('mentor-college-pill'),
      mentorBio: document.getElementById('mentor-bio'),
      mentorLanguages: document.getElementById('mentor-languages'),
      mentorAvailability: document.getElementById('mentor-availability'),
      mentorWhatsappBtn: document.getElementById('mentor-whatsapp-btn')
    };
  }

  function scrollToSection(targetEl) {
    if (!targetEl) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    targetEl.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
  }

  function setupSmoothAnchorLinks(refs) {
    if (!refs.heroCta) return;

    refs.heroCta.addEventListener('click', (event) => {
      const targetId = refs.heroCta.getAttribute('href');
      if (!targetId || !targetId.startsWith('#')) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      scrollToSection(targetEl);
    });
  }

  function populateColleges(refs) {
    if (!refs.collegeSelect || !state.data?.colleges) return;

    const fragment = document.createDocumentFragment();
    state.data.colleges.forEach((college) => {
      const option = document.createElement('option');
      option.value = college.id;
      option.textContent = `${college.shortName} — ${college.fullName}`;
      fragment.appendChild(option);
    });

    refs.collegeSelect.appendChild(fragment);
  }

  function populateProgrammes(refs, collegeId) {
    const select = refs.programmeSelect;
    if (!select) return;

    select.innerHTML = '';

    if (!collegeId) {
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = 'Choose a college first';
      select.appendChild(placeholder);
      select.disabled = true;
      return;
    }

    const matching = (state.data?.programmes || []).filter(
      (programme) => programme.collegeId === collegeId
    );

    if (matching.length === 0) {
      const emptyOption = document.createElement('option');
      emptyOption.value = '';
      emptyOption.textContent = 'No programmes listed for this college yet';
      select.appendChild(emptyOption);
      select.disabled = true;
      return;
    }

    const promptOption = document.createElement('option');
    promptOption.value = '';
    promptOption.textContent = 'Choose your programme';
    select.appendChild(promptOption);

    const fragment = document.createDocumentFragment();
    matching.forEach((programme) => {
      const option = document.createElement('option');
      option.value = programme.id;
      option.textContent = programme.name;
      fragment.appendChild(option);
    });

    select.appendChild(fragment);
    select.disabled = false;
  }

  function clearValidation(refs) {
    [refs.yearSelect, refs.collegeSelect, refs.programmeSelect].forEach((field) => {
      if (field) field.removeAttribute('aria-invalid');
    });
    if (refs.feedback) {
      refs.feedback.textContent = '';
      refs.feedback.hidden = true;
    }
  }

  function showValidationError(refs, message, invalidFields) {
    invalidFields.forEach((field) => {
      if (field) field.setAttribute('aria-invalid', 'true');
    });

    if (refs.feedback) {
      refs.feedback.textContent = message;
      refs.feedback.hidden = false;
    }

    const firstFocusable = invalidFields.find((field) => field && !field.disabled);
    if (firstFocusable) {
      firstFocusable.focus();
    }
  }

  function findCollegeByKey(key) {
    if (!key || !state.data?.colleges) return null;
    const normalized = String(key).trim().toLowerCase();
    return (
      state.data.colleges.find(
        (college) =>
          college.id.toLowerCase() === normalized ||
          college.shortName.toLowerCase() === normalized
      ) || null
    );
  }

  function hasValidCoordinates(college) {
    return (
      college &&
      college.lat !== null &&
      college.lat !== undefined &&
      college.lng !== null &&
      college.lng !== undefined &&
      Number.isFinite(Number(college.lat)) &&
      Number.isFinite(Number(college.lng))
    );
  }

  function selectMentorForCollege(targetCollege) {
    const mentors = state.data?.mentors || [];
    if (mentors.length === 0) {
      return { mentor: null, isFallback: true };
    }

    const exactMatch = mentors.find((mentor) => {
      const mentorCollege = String(mentor.college || '').trim().toLowerCase();
      return (
        mentorCollege === targetCollege.shortName.toLowerCase() ||
        mentorCollege === targetCollege.id.toLowerCase()
      );
    });

    if (exactMatch) {
      return { mentor: exactMatch, isFallback: false };
    }

    // Closest mentor from any college using coordinates when available
    if (hasValidCoordinates(targetCollege)) {
      let closestMentor = mentors[0];
      let minDistSq = Infinity;

      mentors.forEach((mentor) => {
        const mentorCollege = findCollegeByKey(mentor.college);
        if (!hasValidCoordinates(mentorCollege)) return;

        const dLat = Number(mentorCollege.lat) - Number(targetCollege.lat);
        const dLng = Number(mentorCollege.lng) - Number(targetCollege.lng);
        const distSq = dLat * dLat + dLng * dLng;

        if (distSq < minDistSq) {
          minDistSq = distSq;
          closestMentor = mentor;
        }
      });

      return { mentor: closestMentor, isFallback: true };
    }

    return { mentor: mentors[0], isFallback: true };
  }

  function renderResult(refs, { year, college, programme }) {
    if (!refs.resultSection) return;

    refs.resultSummary.textContent = `${year} • ${programme.name}`;
    refs.resultCollegeShort.textContent = college.shortName;
    refs.resultCollegeName.textContent = college.fullName;

    // Google Maps button or fallback
    if (hasValidCoordinates(college)) {
      const lat = Number(college.lat);
      const lng = Number(college.lng);
      refs.resultMapsBtn.href = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      refs.resultMapsBtn.hidden = false;
      refs.resultMapsFallback.hidden = true;
    } else {
      refs.resultMapsBtn.hidden = true;
      refs.resultMapsBtn.removeAttribute('href');
      refs.resultMapsFallback.hidden = false;
    }

    // Mentor selection & card rendering
    const { mentor, isFallback } = selectMentorForCollege(college);

    if (mentor) {
      if (isFallback) {
        refs.resultMentorNotice.textContent = `No mentor is currently listed for ${college.shortName}. Here is the closest available mentor from ${mentor.college}:`;
        refs.resultMentorNotice.hidden = false;
      } else {
        refs.resultMentorNotice.textContent = '';
        refs.resultMentorNotice.hidden = true;
      }

      refs.mentorName.textContent = mentor.name;
      refs.mentorProgramme.textContent = mentor.programme;
      refs.mentorCollegePill.textContent = mentor.college;
      refs.mentorBio.textContent = mentor.bio || '';
      refs.mentorAvailability.textContent = mentor.availability;

      refs.mentorLanguages.innerHTML = '';
      (mentor.languages || []).forEach((language) => {
        const pill = document.createElement('span');
        pill.className = 'pill';
        pill.textContent = language;
        refs.mentorLanguages.appendChild(pill);
      });

      const digitsOnly = String(mentor.whatsapp || '').replace(/\D/g, '');
      if (digitsOnly) {
        refs.mentorWhatsappBtn.href = `https://wa.me/${digitsOnly}`;
        refs.mentorWhatsappBtn.hidden = false;
      } else {
        refs.mentorWhatsappBtn.hidden = true;
      }
    }

    refs.resultSection.hidden = false;

    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }

    scrollToSection(refs.resultSection);

    if (window.MakAnimations?.revealResult) {
      window.MakAnimations.revealResult();
    }
  }

  function setupWayForm(refs) {
    if (!refs.form) return;

    refs.collegeSelect.addEventListener('change', () => {
      clearValidation(refs);
      populateProgrammes(refs, refs.collegeSelect.value);
    });

    refs.yearSelect.addEventListener('change', () => clearValidation(refs));
    refs.programmeSelect.addEventListener('change', () => clearValidation(refs));

    refs.form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearValidation(refs);

      if (!state.data) {
        showValidationError(
          refs,
          'Campus data is still loading. Please try again in a moment.',
          []
        );
        return;
      }

      const year = refs.yearSelect.value.trim();
      const collegeId = refs.collegeSelect.value.trim();
      const programmeId = refs.programmeSelect.value.trim();

      const invalidFields = [];
      if (!year) invalidFields.push(refs.yearSelect);
      if (!collegeId) invalidFields.push(refs.collegeSelect);
      if (!programmeId) invalidFields.push(refs.programmeSelect);

      if (invalidFields.length > 0) {
        const hasNoProgrammes =
          collegeId &&
          refs.programmeSelect.disabled &&
          (state.data.programmes || []).every((p) => p.collegeId !== collegeId);

        const message = hasNoProgrammes
          ? 'No programmes are listed for that college yet. Please pick another college to continue.'
          : 'Please fill in your year, college, and programme so we can match you with the right place and mentor.';

        showValidationError(refs, message, invalidFields);
        return;
      }

      const college = findCollegeByKey(collegeId);
      const programme = (state.data.programmes || []).find((p) => p.id === programmeId);

      if (!college || !programme) {
        showValidationError(
          refs,
          'Please re-select your college and programme to continue.',
          [refs.collegeSelect, refs.programmeSelect]
        );
        return;
      }

      renderResult(refs, { year, college, programme });
    });
  }

  async function loadCampusData(refs) {
    try {
      const response = await fetch('data/data.json');
      if (!response.ok) {
        throw new Error(`Failed to load campus data (${response.status})`);
      }
      state.data = await response.json();
      populateColleges(refs);
    } catch (error) {
      console.error('Mak Compass data load error:', error);
      if (refs.feedback) {
        refs.feedback.textContent = 'We could not load campus data right now. Please refresh and try again.';
        refs.feedback.hidden = false;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const refs = getRefs();
    setupSmoothAnchorLinks(refs);
    setupWayForm(refs);
    loadCampusData(refs);
  });
})();
