// Loads data/general_concepts.json and runs the "show me" -> "got it" loop.

const NAME_EL   = document.getElementById('concept-name');
const DETAILS_EL= document.getElementById('concept-details');
const SHOW_BTN  = document.getElementById('show-btn');
const NEXT_BTN  = document.getElementById('next-btn');
const STATUS_EL = document.getElementById('status');

let concepts = [];         // [{concept, details}, ...]
let bag = [];              // indices remaining in current cycle
let currentIndex = null;   // number

async function loadData() {
  try {
    const res = await fetch('data/general_concepts.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();

    // Basic validation & cleaning
    concepts = rows
      .filter(r => r && typeof r.concept === 'string' && typeof r.details === 'string')
      .map(r => ({
        concept: r.concept.trim(),
        details: r.details.trim()
      }))
      .filter(r => r.concept && r.details);

    if (concepts.length === 0) throw new Error('No concepts found after cleaning.');

    refillBag();
    pickAndShowNewConcept();
    STATUS_EL.textContent = `Loaded ${concepts.length} concepts`;
  } catch (err) {
    STATUS_EL.textContent = `Failed to load data: ${err.message}`;
    console.error(err);
  }
}

function refillBag() {
  bag = Array.from(concepts.keys());
  // Fisher–Yates shuffle
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
}

function pickAndShowNewConcept() {
  if (bag.length === 0) refillBag();
  currentIndex = bag.pop();

  const item = concepts[currentIndex];
  NAME_EL.textContent = item.concept;
  DETAILS_EL.textContent = item.details;

  // Reset view state
  DETAILS_EL.classList.add('hidden');
  SHOW_BTN.style.display = 'inline-block';
  NEXT_BTN.style.display = 'none';
}

SHOW_BTN.addEventListener('click', () => {
  DETAILS_EL.classList.remove('hidden');
  SHOW_BTN.style.display = 'none';
  NEXT_BTN.style.display = 'inline-block';
});

NEXT_BTN.addEventListener('click', () => {
  pickAndShowNewConcept();
});

// Kick off
document.addEventListener('DOMContentLoaded', loadData);
