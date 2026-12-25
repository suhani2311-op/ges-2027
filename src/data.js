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

// Startups, competitions, investors and speakers are the figures in the GES Brochure 2027. Confirm the student figure with the team.
export const KEY_FACTS = [
  { value: 10000, suffix: '+', label: 'Students' },
  { value: 300, suffix: '+', label: 'Startups' },
  { value: 10, suffix: '+', label: 'Competitions' },
  { value: 85, suffix: '+', label: 'Investors' },
  { value: 80, suffix: '+', label: 'Speakers' }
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
  sp('Karthi Kumar Marshan', 'Former CMO', ''),
  // Informal Night performers, from the GES Brochure 2027
  ...[['Ashish Solanki', 2026], ['Nishant Suri', 2025], ['Jaspreet Singh', 2023], ['Biswa Kalyan Rath', 2020]].map(([name, year]) => ({ name, role: 'Comedian', org: `Informal Night ${year}`, photo: `/img/arena/${name.toLowerCase().replace(/ /g, '-')}.webp`, full: true }))
];
// 2027 speakers: add { name, role, org, photo } entries as they are confirmed.
export const SPEAKERS_2027 = [];

// [title, one line, photo, extra line shown when the card is opened]
export const EVENTS = [
  ['Keynotes', 'Big ideas from leaders who have done it.', '/img/gallery/07.webp', 'Past speakers include Sundar Pichai, Nitin Gadkari and Ritesh Aggarwal.'],
  ['Panel discussions', 'Experts debate where industries are heading.', '/img/gallery/01.webp', 'Founders, investors and industry leaders share one stage.'],
  ['Fireside chats', 'Honest conversations about wins and failures.', '/img/gallery/11.webp', 'Hear the decisions behind each company, in the words of the people who made them.'],
  ['Workshops', 'Hands-on practice in product, marketing, tech and finance.', '/img/gallery/06.webp', 'Work through real problems and take the methods back to your own idea.'],
  ['Networking', 'Meet founders, investors and future co-founders.', '/img/gallery/14.webp', 'Explore mentorship and find potential co-founders or advisors.'],
  ['Informal night', 'Unwind with comedy and entertainment.', '/img/gallery/02.webp', 'Past nights have featured Biswa Kalyan Rath, Jaspreet Singh and Ashish Solanki.']
];

// id is used in the Apply link. icon names are in src/icons.js; logo (optional) replaces the icon. Set url to send Apply to an external page.
export const COMPETITIONS = [
  { id: 'empresario', name: 'Empresario', line: 'Pitch your business model to investors.', prize: 'INR 8M+ in services', deadline: '[Deadline]', icon: 'empresario', logo: '/img/empresario.webp', url: '' },
  { id: 'million-at-stake', name: 'Million At Stake', line: 'Raise funding for your startup.', prize: 'Direct investment', deadline: '[Deadline]', icon: 'million', logo: '/img/million-at-stake.webp', url: '' },
  { id: 'business-game', name: 'Business Game', line: 'Solve live business challenges as a team.', prize: 'INR 2 lakhs+', deadline: '[Deadline]', icon: 'knight', url: '' },
  { id: 'invest-o-spective', name: 'Invest-O-Spective', line: 'Think and decide like an investor.', prize: 'INR 1.5 lakhs+', deadline: '[Deadline]', icon: 'invest', url: '' },
  { id: 'ai-volution', name: 'AI-Volution', line: 'Build an AI-based application.', prize: 'INR 2 lakhs+', deadline: '[Deadline]', icon: 'ai', url: '' },
  { id: 'supply-macy', name: 'Supply-Macy', line: 'Crack a real supply chain problem.', prize: 'INR 1.5 lakhs+', deadline: '[Deadline]', icon: 'supply', url: '' },
  { id: 'rd-symposium', name: 'R&D Symposium', line: 'Turn research into real-world solutions.', prize: '[Prize]', deadline: '[Deadline]', icon: 'lab', url: '' }
];

// [title, one line, photo, detail]
export const STARTUPS = [
  ['Investor–Startup Connect', 'Meet investors for funding and mentoring.', '/img/gallery/04.webp', 'Pitch to investors and leading VCs, and get guidance from industry experts.'],
  ['Product Expo', 'Show your product to a large audience.', '/img/gallery/09.webp', 'Put it in front of students, entrepreneurs, industry leaders and professors.'],
  ['Intern Carnival', 'Hire talented students.', '/img/gallery/14.webp', 'Recruit interns from IIT Kharagpur and from students attending GES.'],
  ['Co-Founders Meet', 'Find the right partner.', '/img/gallery/13.webp', 'Meet like-minded people and explore building a venture together.']
];

// GES 2026 partners by title, as printed on the official GES 2026 partner strip. Logos are in /public/img/sponsors.
// [name, file]; a 1 as a third value means only a blurry logo is available, so the name is set in type instead. Replace the file and take out the 1 when a sharp logo arrives.
// Left out until their names and sharp logos arrive (unreadable on the strip): skincare, merchandise, gaming, hospitality and accommodation partners, and two media partners.
// Their crops are kept in the logo folder: skincare-partner, merchandise-partner, gaming-partner, hospitality-partner, accommodation-partner, media-partner-badge, media-partner.
export const PARTNERS_2026 = [
  ['Title Partner', [['SBI Life', 'sbi-life']]],
  ['Title Media Partner', [['The Times of India', 'times-of-india']]],
  ['Trading Partner', [['blinkX by JM Financial', 'blinkx']]],
  ['Strategic Partners', [['HDFC Mutual Fund', 'hdfc-mutual-fund'], ['Bank of India Mutual Fund', 'bank-of-india-mutual-fund']]],
  ['Corporate Partners', [['Recla', 'recla'], ['Surya', 'surya'], ['QWR', 'qwr']]],
  ['Associate Partners', [['Monad', 'monad'], ['Unicorn India Ventures', 'unicorn-india-ventures'], ['Intenext Solutions', 'intenext'], ['Berrylicious', 'berrylicious']]],
  ['Technology Partner', [['Tally', 'tally']]],
  ['Automobile Partner', [['e-went', 'e-went']]],
  ['Knowledge Partner', [['Wadhwani Foundation', 'wadhwani']]],
  ['Study Abroad Partner', [['IDP', 'idp']]],
  ['Incubation Partner', [['Agri Business Incubation Foundation, IIT Kharagpur', 'agri-business-incubation']]],
  ['Luxury Partner', [['Classic Cars Calcutta', 'classic-cars-calcutta']]],
  ['CAP Title Partner', [['Pulseband', 'pulseband']]],
  ['Entertainment Partner', [['White Heaven', 'white-heaven', 1]]],
  ['Official Beverage Partner', [['Campa', 'campa', 1]]],
  ['Premium Hydration Partner', [['Aghora Wellness', 'aghora-wellness']]],
  ['Hydration Partner', [['Ecofit', 'ecofit', 1]]],
  ['Exclusive Experience Partner', [['Klook', 'klook']]],
  ['Ticketing Partner', [['MeraEvents', 'meraevents']]],
  ['CAP Partners', [['Tribe Kombucha', 'tribe-kombucha'], ['Gift Kya De', 'gift-kya-de'], ['Nutribs', 'nutribs'], ['Bellavita', 'bellavita'], ['Blessed Bharat', 'blessed-bharat'], ['Hoi Polloi', 'hoi-polloi'], ['Blaw', 'blaw'], ['Hitbullseye', 'hitbullseye']]],
  ['National Media Partners', [['CNBC', 'cnbc'], ['CNN-News18', 'cnn-news18'], ['News18 India', 'news18-india'], ['News Nation', 'news-nation'], ['Mid-day', 'mid-day'], ['DNA', 'dna', 1], ['The Free Press Journal', 'free-press-journal', 1], ['The Telegraph Online Edugraph', 'edugraph', 1], ['Youth Incorporated', 'youth-incorporated', 1], ['siliconindia', 'siliconindia', 1], ['DU Beat', 'du-beat'], ['NewsReach', 'newsreach'], ['StartupNews.fyi', 'startupnews'], ['KaroStartup', 'karostartup']]]
];

// 2027 sponsor logos by category, shown once added: ['Title sponsor', [['Name', '/img/sponsors/name.webp']]]
export const SPONSORS = [];

export const FAQS = [
  ['What is GES?', 'The Global Entrepreneurship Summit is the annual flagship summit of the Entrepreneurship Cell, IIT Kharagpur. It has run since 2007 and brings students, founders, investors and industry leaders together for talks, competitions, pitching and networking.'],
  ['When and where is GES 2027?', 'GES 2027 runs from 12 to 14 February 2027 on the IIT Kharagpur campus in West Bengal.'],
  ['Who can attend?', 'Students, professors, startup founders and professionals. You do not need to be from IIT Kharagpur, and you do not need a startup.'],
  ['How do I register?', 'Fill in the form on the <a href="#/register">Register page</a>. You will get a registration ID on screen. Save it and bring it with you.'],
  ['Which competitions can I enter?', 'Empresario, Million At Stake, Business Game, Invest-O-Spective, AI-Volution, Supply-Macy and the R&amp;D Symposium. Each one has its own application on the <a href="#/competitions">Competitions page</a>.'],
  ['What does my startup get out of GES?', 'You can pitch to investors, show your product at the Product Expo, hire interns and meet potential co-founders. Start with the <a href="#/apply/startup">startup application</a>.'],
  ['Will I get a certificate?', 'Yes. Participants receive a certificate of participation.'],
  ['How do I reach the campus?', 'Kharagpur Junction (KGP) is the nearest railway station, with regular trains from Kolkata. The nearest major airport is Netaji Subhas Chandra Bose International Airport, Kolkata.'],
  ['Is there a fee, and is accommodation provided?', 'Fee and accommodation details will be announced on this website before the summit.'],
  ['How can my organisation sponsor GES?', 'Send the <a href="#/apply/sponsor">sponsorship form</a>, or call the team listed on the <a href="#/sponsors">Sponsors page</a>.']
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
  people: [
    { name: 'Yash Gupta', email: 'gupta.yash@ecell-iitkgp.co.in', phone: '+91 76888 42669' },
    { name: 'Sanya Aggarwal', email: 'aggarwal.sanya@ecell-iitkgp.co.in', phone: '+91 83077 88940' }
  ],
  // shown at the end of the Sponsors page
  sponsorship: [
    { name: 'Ritesh Thosare', phone: '+91 90754 57648' },
    { name: 'Samyak Lahoti', phone: '+91 94207 72966' },
    { name: 'Udaysingh Parihar', phone: '+91 91582 38476' }
  ],
  address: ['Entrepreneurship Cell,', 'IIT Kharagpur,', 'West Bengal 721302, India']
};
export const SOCIALS = [
  ['Instagram', 'https://www.instagram.com/iitkgp_ecell/'], ['LinkedIn', 'https://www.linkedin.com/company/ecellkgp/'],
  ['Facebook', 'https://www.facebook.com/ecell.iitkgp/'], ['X', 'https://x.com/ecelliitkgp'], ['Website', 'https://www.ecell-iitkgp.co.in/']
];

export const POLICIES = {
  terms: ['Terms and Conditions', ['[Terms and conditions text to be supplied by the organisers.]', 'By registering you agree to follow the event rules and the code of conduct.']],
  privacy: ['Privacy Policy', ['We collect only the information listed on our forms: your name, contact details, organisation and the details needed to process your registration or enquiry.', 'You can ask us to export or delete your data at any time by emailing the address on the Contact page.', '[Retention period and full policy text to be supplied by the organisers.]']],
  conduct: ['Code of Conduct', ['GES is open to everyone. Treat all participants, speakers and staff with respect.', 'Harassment, discrimination and plagiarism are not tolerated.', '[Full code of conduct to be supplied by the organisers.]']]
};
