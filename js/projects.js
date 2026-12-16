// Every project on the site. Edit here; the page builds itself from this list.
// `stats` stays null until the numbers are real: the card then says the tests are still being written.

export const PROJECTS = [
  {
    id: 'SV-001',
    name: 'Booking Revenue Calculator',
    status: 'Sealed',
    stack: ['JavaScript', 'Vitest', 'fast-check', 'Stryker'],
    what: 'A revenue planner for short-stay hosts across 14 Indian cities, built on real market data: occupancy, nightly rates, weekend pricing and fees.',
    test: 'The money math is pulled out of the page into one module. It is checked by example tests, by property tests that try hundreds of random inputs per rule, and by mutation testing. The first suite scored 86%: almost every test used a one-month period, so "× months" broken into "÷ months" went unnoticed. Mutation testing found it; boundary tests closed it.',
    stats: [['Tests', '46'], ['Mutants killed', '141/145'], ['Mutation score', '97.2%']],
    repo: 'https://github.com/MelloHere09/tested-calculators',
    demo: 'https://mellohere09.github.io/tested-calculators/booking/',
  },
  {
    id: 'SV-002',
    name: 'Car Detailing Calculator',
    status: 'Sealed',
    stack: ['JavaScript', 'Vitest', 'fast-check', 'Stryker'],
    what: 'Prices PPF, ceramic coating, bundles and monthly plans for a detailing studio, and shows what each offer earns after costs.',
    test: 'Bundles with free items, discounts and plans are where pricing bugs hide. Each rule has its own tests, plus properties such as "a free item never raises the price".',
    stats: [['Tests', '53'], ['Mutants killed', '328/330'], ['Mutation score', '99.4%']],
    repo: 'https://github.com/MelloHere09/tested-calculators',
    demo: 'https://mellohere09.github.io/tested-calculators/detailing/',
  },
  {
    id: 'SV-003',
    name: 'AI Receptionist Eval Suite',
    status: 'Sealing',
    stack: ['Python', 'FastAPI', 'Gemini', 'pytest'],
    what: 'A voice AI receptionist for holiday villas that I built in Python, and the evaluation suite that grades what it says.',
    test: 'Caller scenarios, a written rubric with observable pass/fail criteria, and an automatic grader. The rubric is the point: two people reading the same call reach the same score.',
    stats: null,
    repo: 'https://github.com/MelloHere09/receptionist-evals',
    demo: null,
  },
  {
    id: 'SV-004',
    name: 'Spec-to-Test Kit',
    status: 'Sealed',
    stack: ['Python', 'pytest', 'Hypothesis', 'Docker'],
    what: 'A new feature for a real open-source Python library (humanize): Indian lakh and crore number formatting, written the way a hard coding task is written, with a precise spec, hidden tests and a reference solution.',
    test: 'Every spec requirement maps to tests in a grid. 17 believable wrong solutions must each fail, and do. Repeat runs exposed two flakiness bugs in my own kit, a stale Hypothesis database and stale Python bytecode, and both are fixed.',
    stats: [['Hidden tests', '97'], ['Wrong solutions rejected', '17/17'], ['Repeat runs', '10/10']],
    repo: 'https://github.com/MelloHere09/spec-to-test-kit',
    demo: null,
  },
];

export const TOOLS = ['Python', 'JavaScript', 'pytest', 'Hypothesis', 'Vitest', 'fast-check', 'Mutation testing', 'Rubric design', 'FastAPI', 'Three.js'];
