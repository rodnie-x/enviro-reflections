// assets/site-data.js — your details live in ONE file.
// Edit this object; every page reads it on load.
window.SITE_DATA = {
  name: "[Your name]",
  program: "[Your program and year]",
  subject: "Environmental Science",
  subjectCode: "[Subject code]",
  instructor: "[Instructor name]",
  school: "[School name]",
  semester: "[Semester]",
  schoolYear: "[School year]",
  intro: "[Two-line intro about you and this portfolio.]",
  advocacy: "[Your advocacy line — one sentence.]",
  skills: ["Field sampling", "Data encoding", "Report writing"],
  // Rubric weights (must sum to 100). Drives the completeness ring + Course page.
  weights: {
    course: 10,
    units: 30,
    outputs: 25,
    fieldTrip: 10,
    gallery: 5,
    reflection: 20
  },
  // Sections tracked for completeness (id -> weight key)
  sections: [
    { id: "cover", label: "Cover", weightKey: "course" },
    { id: "about", label: "About", weightKey: "course" },
    { id: "course", label: "Course", weightKey: "course" },
    { id: "units", label: "Units", weightKey: "units" },
    { id: "outputs", label: "Outputs", weightKey: "outputs" },
    { id: "fieldTrip", label: "Field Trip", weightKey: "fieldTrip" },
    { id: "gallery", label: "Gallery", weightKey: "gallery" },
    { id: "reflection", label: "Reflection", weightKey: "reflection" }
  ]
};

// Filled-state tracker (localStorage). Default all false.
window.FILL_STATE = (function () {
  const KEY = 'envi-portfolio-fill';
  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { state = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  return {
    get: (id) => !!state[id],
    set: (id, v) => { state[id] = !!v; save(); },
    all: () => ({ ...state }),
    totalWeight: () => {
      const d = window.SITE_DATA;
      let total = 0, filled = 0;
      (d.sections || []).forEach((s) => {
        const w = d.weights[s.weightKey] || 0;
        total += w;
        if (state[s.id]) filled += w;
      });
      return total ? Math.round((filled / total) * 100) : 0;
    }
  };
})();
