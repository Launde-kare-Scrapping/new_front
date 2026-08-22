export const scrapers = [
  {
    id: 'scraper-internshala',
    name: 'Internshala Jobs',
    brightDataCollectorId: 'collector-102',
    targetUrl: 'https://internshala.com/jobs',
    description: 'Internship list and stipend extraction',
    expectedSchema: { jobTitle: 'string', company: 'string', location: 'string', stipend: 'string' },
    status: 'HEALTHY',
    healthScore: 96,
    currentVersion: 'v4',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'scraper-unstop',
    name: 'Unstop Jobs',
    brightDataCollectorId: 'collector-203',
    targetUrl: 'https://unstop.com/jobs',
    description: 'Career board and internship discovery',
    expectedSchema: { title: 'string', company: 'string', location: 'string', type: 'string' },
    status: 'DEGRADED',
    healthScore: 62,
    currentVersion: 'v3',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const incidents = [
  {
    id: 'inc-001',
    scraperId: 'scraper-internshala',
    status: 'HEALING',
    healthScore: 31,
    failureType: 'FIELD_DEGRADATION',
    severity: 'CRITICAL',
    affectedFields: ['salary', 'stipend'],
    diagnosis: 'Salary/stipend extraction degraded due to DOM mutation.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'inc-002',
    scraperId: 'scraper-unstop',
    status: 'RECOVERED',
    healthScore: 91,
    failureType: 'RECORD_COUNT_ANOMALY',
    severity: 'MEDIUM',
    affectedFields: ['count'],
    diagnosis: 'Record count dropped below baseline and was self-healed.',
    createdAt: new Date().toISOString(),
  },
];

export const queueState = {
  'scrape-queue': { waiting: 4, active: 2, completed: 18, failed: 0 },
  'heal-queue': { waiting: 3, active: 1, completed: 12, failed: 1 },
  'verify-queue': { waiting: 2, active: 1, completed: 9, failed: 0 },
  'notification-queue': { waiting: 1, active: 0, completed: 14, failed: 0 },
};
