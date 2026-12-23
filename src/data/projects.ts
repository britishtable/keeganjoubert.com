// The three projects on the home page. Wording agreed with Keegan; change it only with him.
export interface Project {
  slug: 'student-trove' | 'spoorsny' | 'trekboard';
  name: string;
  color: string;
  icon: string;
  problem: string;
  approach: string;
  resultLabel: 'Result' | 'Status';
  result: string;
}

export const projects: Project[] = [
  {
    slug: 'student-trove', name: 'Student Trove', color: 'var(--trove)', icon: '/icons/studenttrove.png',
    problem: 'Every student planner I tried was either thin on features or expensive.',
    approach: 'Two student-first apps, Study Planner and Study Lab, with far more features than the alternatives and a cheap premium tier. Built by a student, for students.',
    resultLabel: 'Result', result: '4.8★ on Google Play, nearly 4,000 downloads',
  },
  {
    slug: 'spoorsny', name: 'Spoorsny', color: 'var(--spoor)', icon: '/icons/spoorsny.svg',
    problem: "Mountain Meanders is great for planning a hike. On the day, the big hiking apps lock a lot behind premium and don't do everything they could.",
    approach: 'One app for the whole hike: planning, on the trail, and reports from other hikers, with the core free.',
    resultLabel: 'Status', result: 'In development, 133 routes live',
  },
  {
    slug: 'trekboard', name: 'TrekBoard', color: 'var(--trek)', icon: '/icons/trekboard.svg',
    problem: 'I wanted one place to plan a trip, record it while travelling, and look back on it afterwards.',
    approach: 'A map-first travel companion. Pins by day, works offline, no account.',
    resultLabel: 'Result', result: 'Live, free to use',
  },
];
