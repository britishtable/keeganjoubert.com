// Structured data (JSON-LD) that ties the name Keegan Joubert to this site, Student Trove and the apps.
// The Person's @id is also used by studenttrove.co.za, so keep it stable.
const SITE = 'https://keeganjoubert.com/';
export const PERSON_ID = `${SITE}#person`;
const ORG_ID = 'https://studenttrove.co.za/#organization';

/** Home and About: who Keegan is, the company he founded, and this site. */
export const identity = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Keegan Joubert',
      url: SITE,
      jobTitle: 'Software developer',
      description: 'Software developer in Cape Town and founder of Student Trove.',
      address: { '@type': 'PostalAddress', addressLocality: 'Cape Town', addressCountry: 'ZA' },
      affiliation: { '@type': 'CollegeOrUniversity', name: 'University of Cape Town' },
      worksFor: { '@id': ORG_ID },
      sameAs: ['https://www.linkedin.com/in/keegan-joubert-63a209301/', 'https://github.com/britishtable'],
    },
    { '@type': 'Organization', '@id': ORG_ID, name: 'Student Trove', url: 'https://studenttrove.co.za/', founder: { '@id': PERSON_ID } },
    { '@type': 'WebSite', '@id': `${SITE}#website`, url: SITE, name: 'Keegan Joubert', publisher: { '@id': PERSON_ID } },
  ],
};

export interface AppFacts { url: string; category: string; os: string }

/** A case study's app, credited to the Person above. */
export const softwareApp = (name: string, description: string, app: AppFacts) => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name,
  url: app.url,
  description,
  applicationCategory: app.category,
  operatingSystem: app.os,
  author: { '@type': 'Person', '@id': PERSON_ID, name: 'Keegan Joubert', url: SITE },
});
