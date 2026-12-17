// All course content lives on the server, so points and answers can be trusted.
// Quiz rows: [question, right answer, wrong, wrong]
const FIELDS = {
  tech: { label: 'Technology and computing', re: /comput|software|inform|cyber|data|program|tech/,
    tasks: ['Build a landing page for a Nigerian business you know', 'Push a project to GitHub with a clear README', 'Solve one beginner coding problem and explain it aloud'],
    quiz: [['Which tag makes the biggest HTML heading?', '<h1>', '<head>', '<p>'], ['What does CSS control?', 'How a page looks', 'Databases', 'Servers'], ['Which keyword starts a loop in JavaScript?', 'for', 'if', 'try']],
    words: ['variable', 'function', 'browser', 'database', 'keyboard'] },
  engineering: { label: 'Engineering', re: /engineer|mechanic|electric|civil|structur/,
    tasks: ['Sketch a simple circuit or structure and label each part', 'Pick one local problem (power, water or roads) and write how you would fix it', 'Learn one free CAD or simulation tool and make a basic drawing'],
    quiz: [['What does a multimeter measure?', 'Voltage, current and resistance', 'Only temperature', 'Wind speed'], ['Ohm\u2019s law links voltage, current and\u2026', 'Resistance', 'Mass', 'Volume'], ['Which unit measures force?', 'Newton', 'Joule', 'Watt']],
    words: ['circuit', 'voltage', 'torque', 'bridge', 'sensor'] },
  business: { label: 'Business and finance', re: /busi|account|econ|financ|market|manage|bank|entrep/,
    tasks: ['Build a one-week budget for a small shop in a spreadsheet', 'Ask a trader what their biggest cost is and note it', 'Write a one-paragraph pitch for a campus business idea'],
    quiz: [['Profit equals\u2026', 'Revenue minus costs', 'Revenue plus costs', 'Sales only'], ['Which Excel formula adds a range?', '=SUM()', '=ADD()', '=TOTAL()'], ['Inflation means\u2026', 'Prices generally rising', 'Prices falling', 'A new tax']],
    words: ['profit', 'budget', 'invoice', 'market', 'customer'] },
  law: { label: 'Law', re: /\blaw|legal|jurisprud/,
    tasks: ['Read one section of the Nigerian Constitution and summarise it in three lines', 'Watch or attend a moot court and note the main arguments', 'Write a one-page plain-language summary of a simple tenancy agreement'],
    quiz: [['Who decides cases in a court?', 'The judge', 'The registrar', 'The bailiff'], ['A contract is\u2026', 'A legally binding agreement', 'A verbal greeting', 'A court fine'], ['\u201cPro bono\u201d work is done\u2026', 'For the public good, unpaid', 'For a high fee', 'In secret']],
    words: ['statute', 'tenant', 'verdict', 'evidence', 'contract'] },
  health: { label: 'Health sciences', re: /medic|nurs|pharm|health|dent|anatom|physio/,
    tasks: ['Practise taking a pulse and breathing rate on a friend', 'Make a one-page hygiene tip sheet for your hostel', 'Interview a health worker about their day (with permission)'],
    quiz: [['How long should you wash your hands with soap?', 'About 20 seconds', '2 seconds', 'Only with water'], ['Which vitamin does the body make from sunlight?', 'Vitamin D', 'Vitamin C', 'Vitamin A'], ['A normal adult resting pulse is about\u2026', '60 to 100 beats a minute', '10 to 20', '200 to 250']],
    words: ['patient', 'vaccine', 'pulse', 'nutrition', 'hygiene'] },
  education: { label: 'Education', re: /educat|teach|pedagog/,
    tasks: ['Plan a 15-minute lesson with one clear objective', 'Teach a concept to a friend and ask what was unclear', 'Find one free teaching resource online and note how you would use it'],
    quiz: [['A good lesson objective is\u2026', 'Clear and measurable', 'Vague', 'Secret'], ['Formative assessment happens\u2026', 'During learning', 'Only at the end', 'Never'], ['What helps students remember best?', 'Active practice and recall', 'Only listening', 'Skipping revision']],
    words: ['lesson', 'pupil', 'syllabus', 'feedback', 'curriculum'] },
  science: { label: 'Science and agriculture', re: /chem|physic|biolog|math|statist|biochem|microbio|geolog|agric|zoolog|botan/,
    tasks: ['Run one simple experiment and record the results in a table', 'Read a short science news article and explain it in three sentences', 'Use a spreadsheet to plot a small set of results'],
    quiz: [['What is the chemical formula for water?', 'H2O', 'CO2', 'O2'], ['A hypothesis is\u2026', 'A testable explanation', 'A proven law', 'A random guess'], ['Which unit measures mass?', 'Kilogram', 'Litre', 'Metre']],
    words: ['atom', 'energy', 'reaction', 'sample', 'cell'] },
  arts: { label: 'Arts, media and social sciences', re: /mass comm|english|history|literat|linguist|sociolog|politic|psycholog|theatre|\barts?\b|philosoph|religio|journal/,
    tasks: ['Write a 300-word article on a campus issue and ask someone to edit it', 'Collect three writing samples into a simple portfolio page', 'Interview one person and write a short profile'],
    quiz: [['A strong headline is\u2026', 'Clear and specific', 'Very long', 'Hidden'], ['Citing sources helps you\u2026', 'Avoid plagiarism', 'Write faster', 'Skip research'], ['A good interview starts with\u2026', 'Prepared questions', 'Guessing', 'No notes']],
    words: ['journal', 'culture', 'editor', 'survey', 'history'] },
  general: { label: 'Study and career skills',
    tasks: ['Find your department notice board or portal and note three upcoming dates', 'Ask a final-year student in your course which skill helped them most', 'Write one career your course leads to and one skill it needs'],
    quiz: [['Best way to remember what you studied?', 'Test yourself', 'Reread once', 'Highlight everything'], ['A strong CV bullet starts with\u2026', 'An action verb', 'I am', 'Hardworking'], ['The 25-minute focus method is called\u2026', 'Pomodoro', 'Marathon', 'Sprint list']],
    words: ['deadline', 'revision', 'planner', 'career', 'habit'] }
};
const DAILY = [['d1', 10], ['d2', 10], ['d3', 10], ['d4', 10], ['d5', 10], ['d6', 10], ['d7', 10]];
const SKILLS = ['s1', 's2', 's3', 's4', 's5', 's6'];

class FieldCatalog {
  keyFor(dept = '') {
    const d = dept.toLowerCase();
    return Object.keys(FIELDS).find(k => FIELDS[k].re && FIELDS[k].re.test(d)) || 'general';
  }
  forDept(dept) {
    const key = this.keyFor(dept), f = FIELDS[key];
    return { key, label: f.label, quiz: f.quiz, words: f.words,
      tasks: f.tasks.map((t, i) => ({ id: `f:${key}:${i + 1}`, t, p: 20, k: 'f' })) };
  }
  // Returns { p, daily? } for a valid challenge, or null. Only today's daily challenge counts.
  challenge(id, dept, dayIndex) {
    const d = DAILY.findIndex(x => x[0] === id);
    if (d >= 0) return d === dayIndex % DAILY.length ? { p: 10, daily: true } : null;
    if (SKILLS.includes(id)) return { p: 20 };
    return this.forDept(dept).tasks.some(t => t.id === id) ? { p: 20 } : null;
  }
}
module.exports = { FieldCatalog };
