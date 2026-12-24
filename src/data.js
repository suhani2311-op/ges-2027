// ============================================================
//  ALL EDITABLE CONTENT LIVES HERE (text, dates, speakers, competitions...).
//  Source: PRD (GES 2027 Website), with photos and facts from the GES Brochure 2027. Text in [square brackets] is shown on the site as "To be announced".
//  Images live in /public/img and are referenced as '/img/...'.
// ============================================================

export const CONFIG = {
  SHEET_URL: '',                // paste the Google Apps Script web app URL (ends in /exec). See google-sheet/SETUP.md
  FORM_ENDPOINT: ''             // optional: a Formspree / Getform URL to also receive form data by email
};

export const EVENT = {
  theme: 'Where ideas meet opportunity',
  dates: '12–14 February 2027',
  start: '2027-02-12T00:00:00+05:30',
  end: '2027-02-14T23:59:59+05:30',
  registrationDeadline: null,   // e.g. '2027-01-31T23:59:00+05:30' shows a notice bar at the top
  venue: 'IIT Kharagpur, West Bengal, India',
  organisers: 'Entrepreneurship Cell, IIT Kharagpur and Rajendra Mishra School of Engineering Entrepreneurship'
};

export const KEY_FACTS = [
  { value: 25000, suffix: '+', label: 'Footfall' },
  { value: 80, suffix: '+', label: 'Speakers' },
  { value: 10, suffix: '+', label: 'Competitions' }
];
// 20 years of E-Cell. Add more milestones as the team confirms them.
export const MILESTONES = [
  ['2006', 'E-Cell is founded', 'A student body is set up at IIT Kharagpur to inspire startups and build an entrepreneurial culture.'],
  ['2007', 'The first GES', 'The summit begins, bringing industry leaders, founders, investors and students together.'],
  ['2025–26', 'INR 2.87 Cr invested', 'Startups raise funding through Million At Stake over two editions.'],
  ['2027', 'GES 2027', 'The summit returns to campus on 12–14 February, marking 20 years of E-Cell.']
];

const sp = (name, role, org) => ({ name, role, org, photo: `/img/speakers/${name.toLowerCase().replace(/ /g, '-')}.webp` });
export const PAST_SPEAKERS = [
  sp('Sundar Pichai', 'CEO', 'Google'),
  sp('Ritesh Aggarwal', 'Co-Founder and CEO', 'OYO'),
  sp('Nitin Gadkari', 'Minister', 'Road Transport and Highways'),
  sp('Alakh Pandey', 'Founder and CEO', 'Physics Wallah'),
  sp('Smriti Irani', 'Former Minister', 'Women and Child Development'),
  sp('Anupam Mittal', 'Co-Founder', 'Shaadi.com'),
  sp('Arjun Malhotra', 'Co-Founder', 'HCL'),
  sp('Rajat Sharma', 'Chairman', 'India TV'),
  sp('Suresh Prabhu', 'Former Minister', 'Railways'),
  sp('Sean Sohn', 'CEO', 'Krafton'),
  sp('Rajni Hasija', 'Former Director', 'IRCTC'),
  sp('Karthi Kumar Marshan', 'Former CMO', '')
];
// 2027 speakers: add { name, role, org, photo } entries as they are confirmed.
export const SPEAKERS_2027 = [];

export const DAYS = ['2027-02-12', '2027-02-13', '2027-02-14'];
export const SCHEDULE = [
  { day: 1, items: [{ time: '[Time]', name: 'Panel discussion', venue: '[Venue]' }] },
  { day: 2, items: [{ time: '[Time]', name: 'Keynote', venue: '[Venue]' }] },
  { day: 3, items: [{ time: '[Time]', name: 'Workshop', venue: '[Venue]' }] }
];

export const EVENTS = [
  ['Keynotes', 'Big ideas from leaders who have done it.', '/img/gallery/07.webp'],
  ['Panel discussions', 'Experts debate where industries are heading.', '/img/gallery/01.webp'],
  ['Fireside chats', 'Honest conversations about wins and failures.', '/img/gallery/11.webp'],
  ['Workshops', 'Hands-on practice in product, marketing, tech and finance.', '/img/gallery/06.webp'],
  ['Networking', 'Meet founders, investors and future co-founders.', '/img/gallery/14.webp'],
  ['Informal night', 'Unwind with comedy and entertainment.', '/img/gallery/02.webp']
];

// id is used in the Apply link. icon names are in src/icons.js. Set url to send Apply to an external page.
export const COMPETITIONS = [
  { id: 'empresario', name: 'Empresario', line: 'Pitch your business model to investors.', prize: 'INR 8M+ in services', deadline: '[Deadline]', icon: 'empresario', url: '' },
  { id: 'million-at-stake', name: 'Million At Stake', line: 'Raise funding for your startup.', prize: 'Direct investment', deadline: '[Deadline]', icon: 'million', url: '' },
  { id: 'business-game', name: 'Business Game', line: 'Solve live business challenges as a team.', prize: 'INR 2 lakhs+', deadline: '[Deadline]', icon: 'knight', url: '' },
  { id: 'invest-o-spective', name: 'Invest-O-Spective', line: 'Think and decide like an investor.', prize: 'INR 1.5 lakhs+', deadline: '[Deadline]', icon: 'invest', url: '' },
  { id: 'ai-volution', name: 'AI-Volution', line: 'Build an AI-based application.', prize: 'INR 2 lakhs+', deadline: '[Deadline]', icon: 'ai', url: '' },
  { id: 'supply-macy', name: 'Supply-Macy', line: 'Crack a real supply chain problem.', prize: 'INR 1.5 lakhs+', deadline: '[Deadline]', icon: 'supply', url: '' },
  { id: 'rd-symposium', name: 'R&D Symposium', line: 'Turn research into real-world solutions.', prize: '[Prize]', deadline: '[Deadline]', icon: 'lab', url: '' }
];

// [title, one line, photo]
export const STARTUPS = [
  ['Investor–Startup Connect', 'Meet investors for funding and mentoring.', '/img/gallery/04.webp'],
  ['Product Expo', 'Show your product to a large audience.', '/img/gallery/09.webp'],
  ['Intern Carnival', 'Hire talented students.', '/img/gallery/14.webp'],
  ['Co-Founders Meet', 'Find the right partner.', '/img/gallery/13.webp']
];

// A few past sponsors from the brochure: [name, role, logo]
export const PAST_SPONSORS = [
  ['SBI Life', 'Title Partner 2026', '/img/sponsors/sbi-life.webp'],
  ['Tata Capital', 'Co-Title Partner 2025', '/img/sponsors/tata-capital.webp'],
  ['The Times of India', 'Title Media Partner 2026', '/img/sponsors/times-of-india.webp'],
  ['MG', 'Title Partner 2025', '/img/sponsors/mg.webp'],
  ['Tally', 'Technology Partner', '/img/sponsors/tally.webp'],
  ['Wadhwani Foundation', 'Knowledge Partner', '/img/sponsors/wadhwani.webp']
];

// 2027 sponsor logos by category, shown once added: ['Title sponsor', [['Name', '/img/sponsors/name.webp']]]
export const SPONSORS = [];

export const FAQS = [
  ['Who can attend?', 'Students, founders and professionals.'],
  ['Is there a fee?', '[Fee details]'],
  ['Is accommodation provided?', '[Accommodation details]'],
  ['Will I get a certificate?', 'Yes. Participants receive a certificate of participation.']
];

// Flashcards: [icon, title, description]
export const BENEFITS = [
  ['bridge', 'Connect ideas with enterprise', 'Network with founders, CXOs and investors, and find mentors or advisors.'],
  ['podium', 'Meet global leaders', 'Learn from people who lead companies, ministries and institutions.'],
  ['rocket', 'Turn ideas into ventures', 'Pitch to investors and receive funding and mentoring from industry experts.'],
  ['hands', 'Build lasting collaborations', 'Meet like-minded people and future co-founders from across the country.'],
  ['trophy', 'Compete at a national level', 'Take on competitions in strategy, finance, operations and AI.'],
  ['bulb', 'Learn through practice', 'Gain hands-on experience in workshops and through startup internships.']
];

export const AUDIENCE = ['Entrepreneurs and founders', 'Innovators and makers', 'Academics and mentors', 'Investors and funders', 'Policy makers', 'Students and young founders'];

const photo = (n, group, caption) => ({ src: `/img/gallery/${String(n).padStart(2, '0')}.webp`, group, caption });
export const GALLERY = [
  photo(1, 'GES', 'The opening session of GES 2026'), photo(4, 'Million At Stake', 'A startup receives its investment cheque'), photo(3, 'GES', 'Participants in the main lecture theatre'),
  photo(6, 'Empresario', 'A session for early-stage founders'), photo(2, 'GES', 'An evening at the open-air theatre'), photo(8, 'Million At Stake', 'Founders and investors with E-Cell'),
  photo(5, 'GES', 'The audience during a session'), photo(9, 'Empresario', 'A founder presents to the audience'), photo(10, 'Million At Stake', 'An investment is announced'),
  photo(7, 'GES', 'A full house for a speaker session'), photo(11, 'Empresario', 'An interactive panel session'), photo(12, 'Million At Stake', 'Winners of Million At Stake'),
  photo(13, 'Empresario', 'Founders and mentors in discussion'), photo(14, 'Empresario', 'Participants between sessions')
];

export const CONTACT = {
  emails: ['ghuge.chaitanya@ecell-iitkgp.co.in', 'thosare.ritesh@ecell-iitkgp.co.in'],
  phones: ['+91 90754 57648', '+91 76888 42669'],
  address: ['Entrepreneurship Cell,', 'IIT Kharagpur,', 'West Bengal 721302, India']
};
export const SOCIALS = [
  ['Instagram', 'https://www.instagram.com/iitkgp_ecell/'], ['LinkedIn', 'https://www.linkedin.com/company/ecellkgp/'],
  ['Facebook', 'https://www.facebook.com/ecell.iitkgp/'], ['X', 'https://x.com/ecelliitkgp'], ['Website', 'https://www.ecell-iitkgp.co.in/']
];

export const COUNTRIES = ['India', 'Australia', 'Bangladesh', 'Bhutan', 'Canada', 'China', 'France', 'Germany', 'Indonesia', 'Italy', 'Japan', 'Kenya', 'Malaysia', 'Nepal', 'Netherlands', 'New Zealand', 'Nigeria', 'Pakistan', 'Qatar', 'Saudi Arabia', 'Singapore', 'South Africa', 'South Korea', 'Spain', 'Sri Lanka', 'Sweden', 'Switzerland', 'Thailand', 'United Arab Emirates', 'United Kingdom', 'United States', 'Other'];

export const POLICIES = {
  terms: ['Terms and Conditions', ['[Terms and conditions text to be supplied by the organisers.]', 'By registering you agree to follow the event rules and the code of conduct.']],
  privacy: ['Privacy Policy', ['We collect only the information listed on our forms: your name, contact details, organisation and the details needed to process your registration or enquiry.', 'You can ask us to export or delete your data at any time by emailing the address on the Contact page.', '[Retention period and full policy text to be supplied by the organisers.]']],
  conduct: ['Code of Conduct', ['GES is open to everyone. Treat all participants, speakers and staff with respect.', 'Harassment, discrimination and plagiarism are not tolerated.', '[Full code of conduct to be supplied by the organisers.]']]
};
