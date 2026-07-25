/**
 * Static careers content (hiring process + candidate FAQs + why-join).
 * Benefits and culture are additionally driven by the CMS `life` site setting
 * (editable in the admin) — this file provides stable structural content.
 */
export const HIRING_PROCESS: { step: string; body: string; icon: string }[] = [
  { step: 'Application', body: 'Apply online with your CV. It takes a couple of minutes and you get an immediate confirmation.', icon: 'send' },
  { step: 'Resume Screening', body: 'Our team reviews your experience against the role and reaches out if there is a fit.', icon: 'file-search' },
  { step: 'Technical Assessment', body: 'A practical, role-relevant task or challenge — designed to reflect the real work, not trick questions.', icon: 'terminal' },
  { step: 'Technical Interview', body: 'A conversation with senior practitioners about your approach, depth and problem-solving.', icon: 'users' },
  { step: 'HR Discussion', body: 'We align on role expectations, ways of working, compensation and your questions for us.', icon: 'message-circle' },
  { step: 'Offer', body: 'If it is a match on both sides, we make you an offer and walk you through the details.', icon: 'badge-check' },
  { step: 'Onboarding', body: 'We set you up to do your best work from day one, with mentorship and a clear ramp-up plan.', icon: 'rocket' },
];

export const CANDIDATE_FAQS: { q: string; a: string }[] = [
  { q: 'How do I apply?', a: 'Browse the open positions below, open the role that fits, and submit the application form with your CV. If nothing matches today, you can still send us your resume and we will keep it on file.' },
  { q: 'What is the hiring process?', a: 'Application → resume screening → a practical technical assessment → a technical interview → an HR discussion → offer → onboarding. We keep it clear and respectful of your time.' },
  { q: 'Do you offer internships?', a: 'We consider internships and early-career roles when we have capacity to mentor properly. If an internship is not listed, send us your resume and tell us what you are looking for.' },
  { q: 'Can I apply for multiple positions?', a: 'Yes. If more than one role fits your skills, feel free to apply to each — just tailor your application so we understand your interest in each one.' },
  { q: 'Will I receive a confirmation email?', a: 'Yes. You will get an automatic confirmation as soon as your application is submitted, and our team follows up if there is a fit.' },
  { q: 'How long does the recruitment process take?', a: 'It varies by role and scheduling, but we aim to keep things moving and to keep you informed at each stage rather than leaving you guessing.' },
  { q: 'Do you support remote work?', a: 'Many of our roles are remote-friendly or hybrid — the work mode is listed on each position. Where a role requires on-site presence, we say so up front.' },
  { q: 'How can I update my application?', a: 'If you need to update your details or resume after applying, simply reply to your confirmation email or contact us and we will update your record.' },
];

export const WHY_JOIN: { title: string; body: string; icon: string }[] = [
  { title: 'Continuous learning', body: 'Security moves fast, and so do we. You will keep growing your skills on real, varied work.', icon: 'graduation-cap' },
  { title: 'Hands-on enterprise projects', body: 'Work directly on meaningful security assessments and compliance engagements — not busywork.', icon: 'shield-check' },
  { title: 'Mentorship from senior practitioners', body: 'Learn alongside experienced testers and advisors who care about doing security right.', icon: 'users' },
  { title: 'Modern tools & techniques', body: 'Use current tooling and methodologies, and bring your own ideas to how we work.', icon: 'terminal' },
  { title: 'Collaborative environment', body: 'A team that shares knowledge openly and treats every voice with respect.', icon: 'handshake' },
  { title: 'Recognition for performance', body: 'Good work is seen and valued — your contribution matters and is acknowledged.', icon: 'award' },
];
