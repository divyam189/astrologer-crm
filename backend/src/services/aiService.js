/**
 * AI Service Layer
 * Designed for future OpenAI API integration.
 * Currently provides intelligent mock responses based on consultation context.
 */

const REMEDY_SUGGESTIONS = {
  CAREER: [
    'Chant Gayatri Mantra daily at sunrise',
    'Wear Yellow Sapphire (Pukhraj) on index finger',
    'Donate yellow items on Thursdays',
    'Perform Budh (Mercury) puja on Wednesdays',
  ],
  HEALTH: [
    'Chant Mahamrityunjaya Mantra 108 times daily',
    'Wear Red Coral (Moonga) for vitality',
    'Fast on Mondays for Lord Shiva',
    'Perform Hanuman Chalisa recitation',
  ],
  FINANCE: [
    'Install Lakshmi Yantra in puja room',
    'Donate to charity on Fridays',
    'Wear Yellow Sapphire for prosperity',
    'Light ghee lamp before Lakshmi puja',
  ],
  MATCHMAKING: [
    'Perform Mangal Shanti puja if Manglik',
    'Wear Pearl (Moti) for emotional harmony',
    'Chant Venus (Shukra) mantra on Fridays',
    'Visit Kamakhya temple for blessings',
  ],
  GENERAL: [
    'Perform daily Sandhya Vandana',
    'Wear appropriate gemstone based on lagna lord',
    'Chant personal Ishta Devata mantra',
    'Maintain sattvic diet and lifestyle',
  ],
};

const GEMSTONE_MAP = {
  SUN: 'Ruby (Manik)',
  MOON: 'Pearl (Moti)',
  MARS: 'Red Coral (Moonga)',
  MERCURY: 'Emerald (Panna)',
  JUPITER: 'Yellow Sapphire (Pukhraj)',
  VENUS: 'Diamond (Heera)',
  SATURN: 'Blue Sapphire (Neelam)',
  RAHU: 'Hessonite (Gomed)',
  KETU: 'Cat\'s Eye (Lehsunia)',
};

export const generateConsultationSummary = async ({
  clientName,
  consultationNotes,
  problemsDiscussed,
  remediesSuggested,
  consultationType = 'GENERAL',
}) => {
  const problems = problemsDiscussed || 'General life concerns';
  const notes = consultationNotes || 'Standard consultation session';
  const remedies = remediesSuggested || 'Traditional Vedic remedies discussed';

  const summary = `
**Consultation Summary for ${clientName}**

**Session Overview:**
${notes}

**Key Concerns Discussed:**
${problems}

**Remedial Measures Prescribed:**
${remedies}

**Astrological Assessment:**
Based on the ${consultationType.toLowerCase().replace('_', ' ')} analysis, the planetary positions indicate a period of transformation. The client is advised to follow the prescribed remedies with faith and consistency. Regular follow-up consultations are recommended to track progress and adjust remedies as planetary transits evolve.

**Next Steps:**
- Follow prescribed remedies for 40 days minimum
- Maintain a remedy journal
- Schedule follow-up consultation as advised
  `.trim();

  return { summary, generatedAt: new Date().toISOString() };
};

export const suggestRemedies = async ({
  problemsDiscussed,
  consultationType = 'GENERAL',
}) => {
  const type = consultationType in REMEDY_SUGGESTIONS ? consultationType : 'GENERAL';
  const baseRemedies = REMEDY_SUGGESTIONS[type];

  const problems = (problemsDiscussed || '').toLowerCase();
  const additionalRemedies = [];

  if (problems.includes('marriage') || problems.includes('relationship')) {
    additionalRemedies.push('Perform Gauri-Shankar puja for marital harmony');
  }
  if (problems.includes('job') || problems.includes('career')) {
    additionalRemedies.push('Offer water to Sun at sunrise (Surya Arghya)');
  }
  if (problems.includes('health') || problems.includes('illness')) {
    additionalRemedies.push('Recite Dhanvantari mantra for health recovery');
  }
  if (problems.includes('money') || problems.includes('finance')) {
    additionalRemedies.push('Keep Shri Yantra in cash box or wallet');
  }

  const remedies = [...new Set([...baseRemedies, ...additionalRemedies])];

  return {
    remedies,
    reasoning: `Based on ${type.toLowerCase()} consultation type and discussed problems, these Vedic remedies are recommended to harmonize planetary influences.`,
    generatedAt: new Date().toISOString(),
  };
};

export const generateFollowUpNotes = async ({
  clientName,
  consultationNotes,
  problemsDiscussed,
  remediesSuggested,
  followUpDate,
}) => {
  const followUp = followUpDate
    ? new Date(followUpDate).toLocaleDateString('en-IN', { dateStyle: 'long' })
    : 'as scheduled';

  const notes = `
**Follow-up Notes for ${clientName}**

**Previous Session Recap:**
${consultationNotes || 'Initial consultation completed'}

**Issues to Review:**
${problemsDiscussed || 'General progress assessment'}

**Remedies Compliance Check:**
- Verify if client has been following: ${remediesSuggested || 'prescribed remedies'}
- Check gemstone wearing compliance
- Review mantra chanting routine

**Follow-up Agenda (${followUp}):**
1. Assess remedy effectiveness and planetary transit changes
2. Review any new developments since last session
3. Adjust remedies if needed based on current dasha/antardasha
4. Provide updated guidance for upcoming planetary periods

**Recommended Questions:**
- Have you noticed any positive changes since starting remedies?
- Any challenges in following the prescribed routine?
- Any new concerns or life events since last visit?
  `.trim();

  return { notes, generatedAt: new Date().toISOString() };
};

export const suggestGemstones = async ({ consultationType = 'GENERAL', problemsDiscussed }) => {
  const problems = (problemsDiscussed || '').toLowerCase();
  const suggestions = [];

  if (problems.includes('career') || consultationType === 'CAREER') {
    suggestions.push({ planet: 'JUPITER', gemstone: GEMSTONE_MAP.JUPITER, reason: 'Career growth and wisdom' });
    suggestions.push({ planet: 'MERCURY', gemstone: GEMSTONE_MAP.MERCURY, reason: 'Communication and business acumen' });
  }
  if (problems.includes('marriage') || consultationType === 'MATCHMAKING') {
    suggestions.push({ planet: 'VENUS', gemstone: GEMSTONE_MAP.VENUS, reason: 'Love and marital harmony' });
  }
  if (problems.includes('health') || consultationType === 'HEALTH') {
    suggestions.push({ planet: 'MARS', gemstone: GEMSTONE_MAP.MARS, reason: 'Vitality and courage' });
  }
  if (problems.includes('money') || consultationType === 'FINANCE') {
    suggestions.push({ planet: 'JUPITER', gemstone: GEMSTONE_MAP.JUPITER, reason: 'Wealth and prosperity' });
  }

  if (suggestions.length === 0) {
    suggestions.push({ planet: 'JUPITER', gemstone: GEMSTONE_MAP.JUPITER, reason: 'General well-being and fortune' });
  }

  return {
    gemstones: suggestions,
    disclaimer: 'Gemstones should be worn only after proper horoscope analysis. Consult a certified gemologist for authentic stones.',
    generatedAt: new Date().toISOString(),
  };
};
