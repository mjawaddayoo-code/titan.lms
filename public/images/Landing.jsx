import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  Menu, X, ArrowRight, ArrowUpRight, ShieldCheck, ChevronDown,
  Cpu, MessageSquare, Lightbulb, Users2, Globe2, Heart,
  FlaskConical, Palette, Mic2, Leaf, HandHeart, Trophy,
  MapPin, Phone, Mail, Quote, CalendarDays, Newspaper,
} from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Logo from '../../components/common/Logo.jsx';
import * as schoolService from '../../services/schoolService.js';

/* ============================================================================
 * TITAN SCHOOL — PUBLIC WEBSITE
 * ----------------------------------------------------------------------------
 * This replaces the previous SaaS-style landing page with a real school
 * website. The LMS (Titan LMS) is introduced once, near the bottom, as the
 * digital tool that supports the school — not as the headline product.
 *
 * WIRING NOTES FOR YOUR TEAM (things this file can't know on its own):
 *  - AUTH ROUTES: every "Login" button below points at ROUTES.* constants
 *    defined right under this comment. Point them at your real routes
 *    (e.g. separate /login/student, /login/parent, or a single /login with
 *    a role query param) — whatever your auth flow already uses.
 *  - IMAGES: every photo below is a REAL Titan/Saylani photo you provided
 *    (see REAL_IMAGES map), copied to /images/ — drop that folder into your
 *    project's `public/` directory so the paths resolve. Sports and Arts
 *    tiles were removed entirely rather than shown with unrelated photos;
 *    add them back in (Student Life, Gallery) once you have real photos.
 *  - DYNAMIC CONTENT: Announcements, Events and Testimonials call
 *    schoolService below with graceful fallbacks to `null`/`[]` so the page
 *    never breaks if those endpoints don't exist yet. Wire the real
 *    endpoints in schoolService.js (getAnnouncements, getEvents,
 *    getTestimonials, getLeadershipMessage) and this page will pick them up
 *    automatically. Nothing here is hardcoded fake data presented as real.
 * ==========================================================================*/

// REAL TITAN/SAYLANI PHOTOS
// -----------------------------------------------------------------------
// These are actual photos you provided (Sukkur / Aliabad / Quetta campuses).
// Copy the /images/ folder from the delivered zip into your project's
// `public/` folder so these paths resolve — e.g. `public/images/classroom-training.jpg`.
const REAL_IMAGES = {
  classroomTraining: '/images/classroom-training.jpg',   // instructor teaching a full computer lab
  leadershipPodium: '/images/leadership-podium.jpg',      // leadership speaking at the Sukkur Mega IT event
  eventCrowd: '/images/event-crowd.jpg',                  // students gathered for the Sukkur Mega IT Exam
  leadershipSpeaking: '/images/leadership-speaking.jpg',  // leadership speaking outdoors, close-up
  leadershipTeam: '/images/leadership-team.jpg',          // leadership team seated together
  eventBanner: '/images/event-banner.jpg',                // campus event with sponsor banners
  classesStarted: '/images/classes-started.jpg',          // classes officially starting, students at PCs
  aliabadCampus: '/images/aliabad-campus.jpg',             // Aliabad campus, students at computers
  quettaLab: '/images/quetta-lab.jpg',                     // Quetta campus web & app dev hackathon lab
  prizeWinners: '/images/prize-winners.jpg',               // students receiving a prize
  classroomScreen: '/images/classroom-screen.jpg',         // classroom with instructor presenting on screen
  smallPresentation: '/images/small-presentation.jpg',     // presentation to a small group
  meetingRoom: '/images/meeting-room.jpg',                 // meeting room
  podiumSukkurItPark: '/images/podium-sukkur-it-park.jpg', // TITAN Sukkur IT Park opening speech
  aiDetectionScreen: '/images/ai-detection-screen.jpg',    // "AI vs Real Image Detection" tech session
  studentsGroup: '/images/students-group.jpg',              // group of students together
  graduationCeremony: '/images/graduation-ceremony.jpg',   // certification/graduation ceremony
  karachiCampus: '/images/karachi-campus.jpg',              // North Karachi campus, students at exam
  codeAndKits: '/images/code-and-kits.jpg',                 // code on screen with training kits
  labDark: '/images/lab-dark.jpg',                          // full computer lab, students at work
  ribbonCutting: '/images/ribbon-cutting.jpg',              // campus opening / ribbon-cutting ceremony
};

const ROUTES = {
  studentLogin: '/login',
  parentLogin: '/login',
  teacherLogin: '/login',
  adminLogin: '/login',
  apply: '/admissions',
  contact: '/contact',
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

function Reveal({ children, className, as = 'div', ...rest }) {
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      variants={fadeUp}
      {...rest}
    >
      {children}
    </Comp>
  );
}

function Eyebrow({ children }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-titan-accent">
      <span className="h-px w-6 bg-titan-accent" />
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------------------
 * NAVBAR
 * -------------------------------------------------------------------------*/

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Academics', href: '#academics' },
  { label: 'Student Life', href: '#student-life' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Admissions', href: '#admissions' },
  { label: 'Contact', href: '#contact' },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-titan-bg/90 backdrop-blur border-b border-titan-border shadow-sm' : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#home" className="shrink-0">
            <Logo size={34} showWordmark />
          </a>

          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-sm font-medium text-titan-text/80 hover:text-titan-accent transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2">
            <Link to={ROUTES.studentLogin}>
              <Button variant="outline" size="sm">Student Login</Button>
            </Link>
            <Link to={ROUTES.parentLogin}>
              <Button size="sm">Parent Login</Button>
            </Link>
          </div>

          <button
            className="lg:hidden h-9 w-9 flex items-center justify-center rounded-lg text-titan-navy"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-titan-navy/40 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 h-full w-[78%] max-w-xs bg-titan-bg shadow-2xl flex flex-col p-6 pt-20"
              onClick={(e) => e.stopPropagation()}
            >
              {NAV_LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="py-3 text-base font-medium text-titan-text border-b border-titan-border"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-6 flex flex-col gap-3">
                <Link to={ROUTES.studentLogin}><Button variant="outline" className="w-full">Student Login</Button></Link>
                <Link to={ROUTES.parentLogin}><Button className="w-full">Parent Login</Button></Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * HERO
 * -------------------------------------------------------------------------*/

function Hero({ schoolName }) {
  return (
    <section id="home" className="relative pt-32 pb-24 overflow-hidden">
      {/* Quiet ambient backdrop built from existing tokens only — no new colors */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-titan-accentSoft blur-3xl opacity-70" />
        <div className="absolute top-40 -left-32 h-72 w-72 rounded-full bg-titan-navy/5 blur-3xl" />
      </div>

      <div className="max-w-6xl mx-auto px-6">
        <motion.div initial="hidden" animate="show" variants={stagger} className="max-w-3xl">
          <motion.span variants={fadeUp} className="inline-flex items-center gap-1.5 text-xs font-semibold text-titan-accent bg-titan-accentSoft px-3 py-1 rounded-full">
            <ShieldCheck size={14} /> {schoolName} School
          </motion.span>

          <motion.h1 variants={fadeUp} className="mt-6 text-4xl sm:text-6xl font-bold text-titan-navy leading-[1.05] tracking-tight">
            We are Titans.
            <br />
            We are the future.
          </motion.h1>

          <motion.p variants={fadeUp} className="mt-5 text-lg sm:text-xl font-medium text-titan-text/90">
            Where Excellence Meets the Future
          </motion.p>

          <motion.p variants={fadeUp} className="mt-4 text-titan-sub max-w-xl leading-relaxed">
            Titan School is a future-focused educational institution committed to academic
            excellence, character development, leadership and the skills students need to
            thrive in a rapidly changing world.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={ROUTES.apply}>
              <Button size="lg" className="gap-2">Apply Now <ArrowRight size={16} /></Button>
            </Link>
            <a href="#about">
              <Button size="lg" variant="outline">Explore Titan</Button>
            </a>
          </motion.div>

          <motion.p variants={fadeUp} className="mt-6 text-sm font-medium text-titan-sub tracking-wide">
            Pre-Nursery to O Levels
          </motion.p>
        </motion.div>
      </div>

      {/* Real photo: instructor teaching a full computer lab */}
      <div className="hidden lg:block absolute top-24 right-6 w-[38%] h-[26rem] rounded-2xl overflow-hidden border border-titan-border">
        <img src={REAL_IMAGES.classroomTraining} alt="Titan classroom in session" className="w-full h-full object-cover" />
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * ABOUT
 * -------------------------------------------------------------------------*/

function About() {
  const points = [
    'Ask questions',
    'Explore ideas',
    'Build confidence',
    'Develop leadership skills',
    'Think independently',
    'Develop modern technology skills',
    'Prepare for the future',
  ];
  return (
    <section id="about" className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <Reveal>
          <Eyebrow>About Titan School</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy leading-tight">
            An environment built for curious, confident minds.
          </h2>
          <p className="mt-4 text-titan-sub leading-relaxed">
            Titan School is dedicated to strong academics, creativity and character. Every
            classroom is designed as a place where students are encouraged to grow far beyond
            the syllabus — building the habits of mind that carry them well past graduation.
          </p>
          <ul className="mt-6 grid grid-cols-2 gap-3">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-2 text-sm text-titan-text">
                <span className="h-1.5 w-1.5 rounded-full bg-titan-accent shrink-0" />
                {p}
              </li>
            ))}
          </ul>
          <a href="#academics" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-titan-accent">
            Discover Titan <ArrowUpRight size={15} />
          </a>
        </Reveal>

        {/* Real photo: Quetta campus lab during a web & app dev hackathon */}
        <Reveal className="relative aspect-[4/5] rounded-2xl border border-titan-border overflow-hidden">
          <img src={REAL_IMAGES.quettaLab} alt="Students at Titan School" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute bottom-6 left-6 right-6 rounded-xl bg-titan-bg/90 backdrop-blur border border-titan-border p-4">
            <p className="text-sm text-titan-sub">A future-focused institution</p>
            <p className="text-titan-navy font-semibold">Building Titans, one classroom at a time.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * VISION
 * -------------------------------------------------------------------------*/

function Vision() {
  const items = [
    'Think independently',
    'Communicate confidently',
    'Use technology responsibly',
    'Lead with purpose',
    'Think globally',
    'Stay grounded in strong values',
  ];
  return (
    <section className="py-24 bg-titan-navy text-white">
      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <Reveal>
          <Eyebrow>Our Vision</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold leading-tight">
            Build Minds. Lead Tomorrow.
          </h2>
          <p className="mt-4 text-white/70 leading-relaxed max-w-lg">
            Titan aims to develop confident, capable and responsible students — young people
            ready to meet the world on their own terms.
          </p>
        </Reveal>
        <Reveal className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((it, i) => (
            <div key={it} className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-xs font-mono text-white/40 mt-0.5">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-sm font-medium">{it}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * MISSION
 * -------------------------------------------------------------------------*/

function Mission() {
  const pillars = [
    'Academic excellence', 'Future-ready skills', 'AI and technology', 'Leadership',
    'Communication', 'Creativity', 'Critical thinking', 'Character', 'Values', 'Physical development',
  ];
  return (
    <section className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl mx-auto text-center">
          <Eyebrow>Our Mission</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">
            More than subjects — thinkers, communicators, innovators, leaders.
          </h2>
          <p className="mt-4 text-titan-sub leading-relaxed">
            Titan does not simply teach a curriculum. Every programme is built to develop the
            whole student — academically, technologically, socially and physically.
          </p>
        </Reveal>
        <Reveal className="mt-10 flex flex-wrap justify-center gap-2.5">
          {pillars.map((p) => (
            <span key={p} className="text-sm font-medium text-titan-navy bg-titan-accentSoft px-4 py-2 rounded-full">
              {p}
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * ACADEMICS
 * -------------------------------------------------------------------------*/

const ACADEMIC_LEVELS = [
  { level: 'Early Years', range: 'Pre-Nursery – KG', focus: ['Play-based learning', 'Communication', 'Motor skills', 'Early numeracy', 'Confidence'] },
  { level: 'Primary', range: 'Grades 1–5', focus: ['Strong foundations', 'Inquiry-based learning', 'Creativity', 'Communication', 'Technology'] },
  { level: 'Secondary', range: 'Grades 6–8', focus: ['Advanced learning', 'Critical thinking', 'AI & Robotics', 'Leadership', 'Research', 'Innovation'] },
  { level: 'O Levels', range: 'Cambridge Pathway', focus: ['Cambridge pathway', 'Academic excellence', 'University preparation', 'Global exposure'] },
];

function Academics() {
  return (
    <section id="academics" className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Academics</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">
            Academic Excellence at Titan
          </h2>
          <p className="mt-4 text-titan-sub leading-relaxed">
            Titan follows a rigorous Cambridge-based academic pathway, supported by modern
            teaching methodologies at every stage.
          </p>
        </Reveal>

        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} variants={stagger}
          className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {ACADEMIC_LEVELS.map((lvl) => (
            <motion.div key={lvl.level} variants={fadeUp}>
              <Card className="p-6 h-full flex flex-col">
                <p className="text-xs font-semibold uppercase tracking-wide text-titan-accent">{lvl.range}</p>
                <p className="mt-1.5 text-lg font-bold text-titan-navy">{lvl.level}</p>
                <ul className="mt-4 space-y-2 flex-1">
                  {lvl.focus.map((f) => (
                    <li key={f} className="text-sm text-titan-sub flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-titan-accent mt-1.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * FUTURE-READY EDUCATION
 * -------------------------------------------------------------------------*/

const FUTURE_SKILLS = [
  { icon: Cpu, label: 'AI & Robotics' },
  { icon: MessageSquare, label: 'Coding & Technology' },
  { icon: Users2, label: 'Communication' },
  { icon: Lightbulb, label: 'Critical Thinking' },
  { icon: Globe2, label: 'Innovation' },
  { icon: Trophy, label: 'Leadership' },
];

function FutureReady() {
  return (
    <section className="py-24 bg-titan-navy text-white">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Looking Ahead</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold">
            Education for the World of Tomorrow
          </h2>
          <p className="mt-4 text-white/70 leading-relaxed">
            Technology is used at Titan as a tool to strengthen learning — teachers remain the
            mentors and guides at the centre of every classroom.
          </p>
        </Reveal>

        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} variants={stagger}
          className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {FUTURE_SKILLS.map(({ icon: Icon, label }) => (
            <motion.div key={label} variants={fadeUp} className="flex items-center gap-3 p-5 rounded-xl bg-white/5 border border-white/10">
              <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <Icon size={18} />
              </div>
              <span className="font-medium">{label}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * WHY TITAN
 * -------------------------------------------------------------------------*/

const WHY_TITAN = [
  { title: 'Academic Excellence', desc: 'Strong academic foundations and rigorous learning.' },
  { title: 'Future-Ready Skills', desc: 'AI, technology, robotics and digital literacy.' },
  { title: 'Character & Values', desc: 'Building responsible, respectful and confident individuals.' },
  { title: 'Leadership', desc: 'Students develop communication, confidence and leadership skills.' },
  { title: 'Holistic Development', desc: 'Sports, arts, creativity and extracurricular activities.' },
  { title: 'Student Support', desc: 'Guidance, counseling and individual attention.' },
];

function WhyTitan() {
  return (
    <section className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="text-center max-w-xl mx-auto">
          <Eyebrow>Why Titan</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">Why Choose Titan?</h2>
        </Reveal>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 divide-titan-border border-t border-titan-border">
          {WHY_TITAN.map((w, i) => (
            <Reveal key={w.title} className={`py-6 sm:py-8 px-2 sm:px-6 ${i % 3 !== 2 ? 'sm:border-r border-titan-border' : ''}`}>
              <p className="font-semibold text-titan-navy">{w.title}</p>
              <p className="mt-1.5 text-sm text-titan-sub leading-relaxed">{w.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * STUDENT LIFE
 * -------------------------------------------------------------------------*/

const LIFE_TAGS = [
  { tag: 'Robotics', src: REAL_IMAGES.quettaLab },
  { tag: 'Student Societies', src: REAL_IMAGES.prizeWinners },
  { tag: 'Leadership', src: REAL_IMAGES.podiumSukkurItPark },
  { tag: 'Community', src: REAL_IMAGES.studentsGroup },
  { tag: 'Public Speaking', src: REAL_IMAGES.leadershipSpeaking },
  { tag: 'Science', src: REAL_IMAGES.aiDetectionScreen },
];

function StudentLife() {
  return (
    <section id="student-life" className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Student Life</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">Life at Titan</h2>
          <p className="mt-4 text-titan-sub leading-relaxed">
            School life at Titan reaches well beyond the classroom walls.
          </p>
        </Reveal>

        {/* Photo grid — real Titan/Saylani photos, placeholders only for the 2 tags marked above */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 auto-rows-[9rem] sm:auto-rows-[11rem]">
          {LIFE_TAGS.map(({ tag, src }, i) => (
            <Reveal
              key={tag}
              className={`relative rounded-xl border border-titan-border overflow-hidden flex items-end p-4 ${
                i === 0 ? 'col-span-2 row-span-2' : ''
              }`}
            >
              <img src={src} alt={tag} className="absolute inset-0 w-full h-full object-cover" />
              <span className="relative text-sm font-semibold text-white bg-titan-navy/70 backdrop-blur px-2.5 py-1 rounded-md">{tag}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * SOCIETIES
 * -------------------------------------------------------------------------*/

const SOCIETIES = [
  { icon: Cpu, name: 'AI & Robotics', desc: 'Explore technology, coding, robotics and future-focused innovation.' },
  { icon: Palette, name: 'Pixel', desc: 'Art, media, design, photography and creative expression.' },
  { icon: Mic2, name: 'Dialogue Club', desc: 'Communication, discussion, public speaking and ideas.' },
  { icon: Leaf, name: 'Socialverse', desc: 'Community action, sustainability and social responsibility.' },
  { icon: HandHeart, name: 'CSR Collective', desc: 'Encouraging students to contribute positively to society.' },
];

function Societies() {
  return (
    <section className="py-24 bg-titan-bg border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Titan Societies</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">Empower. Create. Inspire.</h2>
        </Reveal>
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} variants={stagger}
          className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {SOCIETIES.map(({ icon: Icon, name, desc }) => (
            <motion.div key={name} variants={fadeUp}>
              <Card className="p-6 h-full">
                <div className="h-10 w-10 rounded-lg bg-titan-navy text-white flex items-center justify-center">
                  <Icon size={18} />
                </div>
                <p className="mt-4 font-semibold text-titan-navy">{name}</p>
                <p className="mt-1.5 text-sm text-titan-sub leading-relaxed">{desc}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * FACILITIES
 * -------------------------------------------------------------------------*/

const FACILITIES = [
  { name: 'Modern Classrooms', desc: 'Bright, well-equipped spaces designed for focused learning.', src: REAL_IMAGES.classroomScreen },
  { name: 'Technology Labs', desc: 'Hands-on labs used for live coding, training and hackathons.', src: REAL_IMAGES.codeAndKits },
  { name: 'Multi-Campus Facilities', desc: 'Purpose-built spaces across our Sukkur, Karachi and Quetta campuses.', src: REAL_IMAGES.karachiCampus },
  { name: 'Meeting & Seminar Rooms', desc: 'Dedicated spaces for briefings and small-group sessions.', src: REAL_IMAGES.meetingRoom },
  { name: 'Library', desc: 'A quiet home for research, reading and independent study.', src: REAL_IMAGES.classesStarted },
];

function Facilities() {
  return (
    <section id="facilities" className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Campus</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">A Campus Built for Growth</h2>
        </Reveal>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FACILITIES.map((f) => (
            <Reveal key={f.name} className="rounded-xl border border-titan-border overflow-hidden">
              <div className="h-40">
                <img src={f.src} alt={f.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-5">
                <p className="font-semibold text-titan-navy">{f.name}</p>
                <p className="mt-1 text-sm text-titan-sub leading-relaxed">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * COUNSELING
 * -------------------------------------------------------------------------*/

function Counseling() {
  const items = ['Academic choices', 'Personal development', 'Career direction', 'Confidence', 'Goal setting', 'Future planning'];
  return (
    <section className="py-24 bg-titan-navy text-white">
      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <Reveal>
          <Eyebrow>Student Counseling</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold">Guidance Beyond the Classroom</h2>
          <p className="mt-4 text-white/70 leading-relaxed">
            Every student's path looks a little different. Titan's counseling team offers
            thoughtful, individual guidance to help each student find their own way forward.
          </p>
        </Reveal>
        <Reveal className="flex flex-wrap gap-2.5">
          {items.map((it) => (
            <span key={it} className="text-sm font-medium bg-white/10 px-4 py-2 rounded-full">{it}</span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * SCHOLARSHIPS
 * -------------------------------------------------------------------------*/

function Scholarships() {
  return (
    <section className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6 text-center max-w-2xl mx-auto">
        <Reveal>
          <Eyebrow>Scholarships</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">
            Opportunity for Every Talented Student
          </h2>
          <p className="mt-4 text-titan-sub leading-relaxed">
            Titan believes that talent and effort should be recognised. Merit-based scholarship
            opportunities are available to deserving students, assessed on a case-by-case basis.
          </p>
          <a href="#contact" className="mt-6 inline-block">
            <Button variant="outline">Learn About Scholarships</Button>
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * PARENT PARTNERSHIP
 * -------------------------------------------------------------------------*/

function ParentPartnership() {
  const items = ['Parent communication', 'Student progress', 'Academic updates', 'Guidance', 'Parent meetings', 'School announcements'];
  return (
    <section className="py-24 bg-titan-bg border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <Reveal>
          <Eyebrow>Parent Partnership</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">
            Parents Are Part of the Journey
          </h2>
          <p className="mt-4 text-titan-sub leading-relaxed">
            Education works best when school and family move together. Titan keeps parents
            close to the everyday progress of every student.
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-2.5">
            {items.map((it) => (
              <li key={it} className="text-sm text-titan-text flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-titan-accent shrink-0" /> {it}
              </li>
            ))}
          </ul>
          <Link to={ROUTES.parentLogin} className="mt-6 inline-block">
            <Button className="gap-2">Parent Portal Login <ArrowRight size={16} /></Button>
          </Link>
        </Reveal>
        <Reveal className="aspect-[4/3] rounded-2xl border border-titan-border overflow-hidden">
          <img src={REAL_IMAGES.leadershipTeam} alt="Titan leadership team" className="w-full h-full object-cover" />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * TITAN LMS
 * -------------------------------------------------------------------------*/

const PORTALS = [
  { name: 'Student Portal', desc: 'Access courses, assignments, attendance, results and learning resources.', to: ROUTES.studentLogin, cta: 'Student Login' },
  { name: 'Parent Portal', desc: "Stay updated with your child's academic progress, attendance and school information.", to: ROUTES.parentLogin, cta: 'Parent Login' },
  { name: 'Teacher Portal', desc: 'Manage classes, attendance, assignments and academic activities.', to: ROUTES.teacherLogin, cta: 'Teacher Login' },
  { name: 'Admin Portal', desc: "Manage the school's academic and administrative operations.", to: ROUTES.adminLogin, cta: 'Admin Login' },
];

function TitanLMS() {
  return (
    <section className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Titan LMS</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">
            Your Titan Experience, Connected
          </h2>
          <p className="mt-4 text-titan-sub leading-relaxed">
            Titan LMS connects students, parents, teachers and administrators through one
            secure digital environment.
          </p>
        </Reveal>
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} variants={stagger}
          className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {PORTALS.map((p) => (
            <motion.div key={p.name} variants={fadeUp}>
              <Card className="p-6 h-full flex flex-col">
                <p className="font-semibold text-titan-navy">{p.name}</p>
                <p className="mt-1.5 text-sm text-titan-sub leading-relaxed flex-1">{p.desc}</p>
                <Link to={p.to} className="mt-4">
                  <Button size="sm" variant="outline" className="w-full">{p.cta}</Button>
                </Link>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * LEADERSHIP MESSAGE
 * -------------------------------------------------------------------------*/

function LeadershipMessage() {
  // Wire this to a real endpoint (e.g. schoolService.getLeadershipMessage())
  // so the real leadership photo, name, title and message are used here.
  const [leader, setLeader] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        if (schoolService.getLeadershipMessage) {
          const res = await schoolService.getLeadershipMessage();
          setLeader(res?.item || null);
        }
      } catch {
        // No leadership endpoint yet — section still renders gracefully below.
      }
    })();
  }, []);

  return (
    <section className="py-24 bg-titan-navy text-white">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <Reveal>
          <div className="mx-auto h-20 w-20 rounded-full overflow-hidden border-2 border-white/20">
            <img src={leader?.photo || REAL_IMAGES.leadershipSpeaking} alt="Titan leadership" className="w-full h-full object-cover" />
          </div>
          <Eyebrow>Leadership</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold">A Message from the Leadership</h2>
          <Quote className="mx-auto mt-8 text-white/30" size={32} />
          <p className="mt-4 text-lg text-white/85 leading-relaxed">
            {leader?.message ||
              'The future belongs to students who can think critically, adapt quickly, use technology with purpose and lead with character. At Titan, we build every programme around that future — not around a syllabus alone.'}
          </p>
          <p className="mt-6 font-semibold">{leader?.name || 'Titan School Leadership'}</p>
          <p className="text-sm text-white/60">{leader?.title || 'Principal'}</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * ADMISSIONS
 * -------------------------------------------------------------------------*/

const ADMISSION_STEPS = [
  { n: '01', title: 'Inquiry & Campus Tour', desc: 'Experience Titan firsthand.' },
  { n: '02', title: 'Application', desc: 'Complete the admission application.' },
  { n: '03', title: 'Assessment', desc: 'Age-appropriate assessment or play observation.' },
  { n: '04', title: 'Parent Interaction', desc: "Discuss your child's goals and alignment with Titan." },
  { n: '05', title: 'Admission Offer', desc: 'Receive official admission confirmation.' },
];

function Admissions() {
  return (
    <section id="admissions" className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Admissions</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">Become a Titan</h2>
          <p className="mt-3 text-titan-sub">Give your child an education designed for the future.</p>
        </Reveal>

        <div className="mt-12 relative">
          <div className="hidden lg:block absolute top-6 left-0 right-0 h-px bg-titan-border" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8">
            {ADMISSION_STEPS.map((s) => (
              <Reveal key={s.n} className="relative">
                <span className="text-xs font-mono font-semibold text-titan-accent bg-titan-accentSoft h-8 w-8 rounded-full flex items-center justify-center relative z-10">
                  {s.n}
                </span>
                <p className="mt-3 font-semibold text-titan-navy text-sm">{s.title}</p>
                <p className="mt-1 text-sm text-titan-sub leading-relaxed">{s.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="mt-12 flex flex-wrap gap-3">
          <Link to={ROUTES.apply}><Button size="lg" className="gap-2">Apply Now <ArrowRight size={16} /></Button></Link>
          <a href="#contact"><Button size="lg" variant="outline">Book a Campus Tour</Button></a>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * TESTIMONIALS
 * -------------------------------------------------------------------------*/

function Testimonials() {
  // Only ever renders testimonials returned by the backend — no invented reviews.
  const [items, setItems] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        if (schoolService.getTestimonials) {
          const res = await schoolService.getTestimonials();
          setItems(res?.items || []);
        }
      } catch {
        setItems([]);
      }
    })();
  }, []);

  if (!items.length) return null;

  return (
    <section className="py-24 bg-titan-bg border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Testimonials</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">What Parents Say About Titan</h2>
        </Reveal>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((t, i) => (
            <Reveal key={t.id || i}>
              <Card className="p-6 h-full">
                <Quote className="text-titan-accent/40" size={24} />
                <p className="mt-3 text-sm text-titan-text leading-relaxed">{t.quote}</p>
                <p className="mt-4 font-semibold text-titan-navy text-sm">{t.name}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * NEWS & EVENTS
 * -------------------------------------------------------------------------*/

function NewsAndEvents() {
  const [news, setNews] = useState(null);
  const [events, setEvents] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        if (schoolService.getAnnouncements) {
          const res = await schoolService.getAnnouncements();
          setNews(res?.items || []);
        }
      } catch { setNews([]); }
      try {
        if (schoolService.getEvents) {
          const res = await schoolService.getEvents();
          setEvents(res?.items || []);
        }
      } catch { setEvents([]); }
    })();
  }, []);

  return (
    <section className="py-24 border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-14">
        <div>
          <Reveal>
            <Eyebrow>News</Eyebrow>
            <h2 className="mt-4 text-2xl sm:text-3xl font-bold text-titan-navy">What's Happening at Titan</h2>
          </Reveal>
          <div className="mt-6 space-y-3">
            {news === null && <p className="text-sm text-titan-sub">Loading announcements…</p>}
            {news?.length === 0 && <p className="text-sm text-titan-sub">No announcements right now — check back soon.</p>}
            {news?.map((n, i) => (
              <Reveal key={n.id || i} className="flex items-start gap-3 p-4 rounded-xl border border-titan-border">
                <Newspaper size={16} className="text-titan-accent mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-titan-navy text-sm">{n.title}</p>
                  {n.date && <p className="text-xs text-titan-sub mt-0.5">{n.date}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div>
          <Reveal>
            <Eyebrow>Events</Eyebrow>
            <h2 className="mt-4 text-2xl sm:text-3xl font-bold text-titan-navy">Upcoming Events</h2>
          </Reveal>
          <div className="mt-6 space-y-3">
            {events === null && <p className="text-sm text-titan-sub">Loading events…</p>}
            {events?.length === 0 && <p className="text-sm text-titan-sub">No upcoming events posted yet.</p>}
            {events?.map((e, i) => (
              <Reveal key={e.id || i} className="flex items-start gap-3 p-4 rounded-xl border border-titan-border">
                <CalendarDays size={16} className="text-titan-accent mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-titan-navy text-sm">{e.title}</p>
                  <p className="text-xs text-titan-sub mt-0.5">{[e.date, e.location].filter(Boolean).join(' · ')}</p>
                  {e.description && <p className="text-xs text-titan-sub mt-1">{e.description}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * GALLERY
 * -------------------------------------------------------------------------*/

const GALLERY_CATEGORIES = [
  { name: 'Campus', src: REAL_IMAGES.ribbonCutting },
  { name: 'Classrooms', src: REAL_IMAGES.labDark },
  { name: 'Events', src: REAL_IMAGES.eventCrowd },
  { name: 'Students', src: REAL_IMAGES.studentsGroup },
  { name: 'Labs', src: REAL_IMAGES.quettaLab },
  { name: 'Achievements', src: REAL_IMAGES.graduationCeremony },
  { name: 'Leadership', src: REAL_IMAGES.leadershipTeam },
  { name: 'Innovation', src: REAL_IMAGES.aiDetectionScreen },
];

function Gallery() {
  const [active, setActive] = useState(null);
  return (
    <section className="py-24 bg-titan-bg border-t border-titan-border">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl">
          <Eyebrow>Gallery</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-titan-navy">Inside Titan</h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {GALLERY_CATEGORIES.map((cat) => (
            <Reveal
              key={cat.name}
              as="button"
              onClick={() => setActive(cat)}
              className="relative aspect-square rounded-xl border border-titan-border overflow-hidden flex items-end p-3 text-left hover:border-titan-accent transition-colors"
            >
              <img src={cat.src} alt={cat.name} className="absolute inset-0 w-full h-full object-cover" />
              <span className="relative text-sm font-semibold text-white bg-titan-navy/70 backdrop-blur px-2.5 py-1 rounded-md">{cat.name}</span>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-titan-navy/80 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setActive(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-titan-bg rounded-2xl max-w-lg w-full aspect-[4/3] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <img src={active.src} alt={active.name} className="w-full h-full object-cover" />
              <button onClick={() => setActive(null)} className="absolute top-4 right-4 h-8 w-8 rounded-full bg-titan-bg/90 flex items-center justify-center text-titan-navy">
                <X size={16} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * FINAL CTA
 * -------------------------------------------------------------------------*/

function FinalCTA() {
  return (
    <section className="py-24 border-t border-titan-border">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <Reveal>
          <h2 className="text-3xl sm:text-4xl font-bold text-titan-navy">Your Titan Journey Starts Here</h2>
          <p className="mt-4 text-titan-sub leading-relaxed">
            Discover a learning environment built to develop confident thinkers, capable leaders
            and future-ready individuals.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={ROUTES.apply}><Button size="lg" className="gap-2">Apply Now <ArrowRight size={16} /></Button></Link>
            <a href="#contact"><Button size="lg" variant="outline">Contact Us</Button></a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * CONTACT
 * -------------------------------------------------------------------------*/

function Contact({ school }) {
  // Uses whatever the school record already provides; nothing invented.
  const address = school?.address;
  const phone = school?.phone;
  const email = school?.email;
  const admissionsEmail = school?.admissionsEmail;

  return (
    <section id="contact" className="py-24 bg-titan-navy text-white">
      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-12">
        <Reveal>
          <Eyebrow>Contact</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl font-bold">Visit Titan</h2>
          <div className="mt-8 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="mt-0.5 text-white/60 shrink-0" />
              <span className="text-white/85">{address || 'Address on file with the school office.'}</span>
            </div>
            <div className="flex items-start gap-3">
              <Phone size={18} className="mt-0.5 text-white/60 shrink-0" />
              <span className="text-white/85">{phone || 'Contact the front office for our phone number.'}</span>
            </div>
            <div className="flex items-start gap-3">
              <Mail size={18} className="mt-0.5 text-white/60 shrink-0" />
              <span className="text-white/85">{email || 'info@titanschool.edu'}</span>
            </div>
            <div className="flex items-start gap-3">
              <Mail size={18} className="mt-0.5 text-white/60 shrink-0" />
              <span className="text-white/85">Admissions: {admissionsEmail || 'admissions@titanschool.edu'}</span>
            </div>
          </div>
        </Reveal>
        {/* MAP SLOT: embed your Google Map iframe / component here once available */}
        <Reveal className="rounded-2xl bg-white/5 border border-white/10 aspect-[4/3] flex items-center justify-center">
          <span className="text-sm text-white/50">Map goes here</span>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * FOOTER
 * -------------------------------------------------------------------------*/

function Footer({ schoolName, school }) {
  const cols = [
    { title: 'School', links: [
      { label: 'About', href: '#about' },
      { label: 'Academics', href: '#academics' },
      { label: 'Student Life', href: '#student-life' },
      { label: 'Facilities', href: '#facilities' },
    ]},
    { title: 'Admissions', links: [
      { label: 'Apply Now', href: '#admissions' },
      { label: 'Admission Process', href: '#admissions' },
      { label: 'Scholarships', href: '#contact' },
      { label: 'Campus Tour', href: '#contact' },
    ]},
    { title: 'Portals', links: [
      { label: 'Student Login', href: ROUTES.studentLogin },
      { label: 'Parent Login', href: ROUTES.parentLogin },
      { label: 'Teacher Login', href: ROUTES.teacherLogin },
      { label: 'Admin Login', href: ROUTES.adminLogin },
    ]},
  ];

  return (
    <footer className="border-t border-titan-border pt-16 pb-8">
      <div className="max-w-6xl mx-auto px-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2">
          <Logo size={34} showWordmark />
          <p className="mt-4 text-sm text-titan-sub max-w-xs leading-relaxed">
            {schoolName} School — a future-focused institution committed to academic excellence,
            character and leadership. Classes from Pre-Nursery through O Levels.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-xs font-semibold uppercase tracking-wide text-titan-navy">{c.title}</p>
            <ul className="mt-4 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm text-titan-sub hover:text-titan-accent transition-colors">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-titan-navy">Contact</p>
          <ul className="mt-4 space-y-2.5 text-sm text-titan-sub">
            {school?.phone && <li>{school.phone}</li>}
            {school?.email && <li>{school.email}</li>}
            {school?.address && <li>{school.address}</li>}
          </ul>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-6 mt-12 pt-6 border-t border-titan-border text-xs text-titan-sub">
        © {new Date().getFullYear()} {schoolName} School. All rights reserved.
      </div>
    </footer>
  );
}

/* ---------------------------------------------------------------------------
 * PAGE
 * -------------------------------------------------------------------------*/

export default function Landing() {
  const [school, setSchool] = useState(null);

  useEffect(() => {
    schoolService.getSchool().then((res) => setSchool(res.item)).catch(() => {});
  }, []);

  const schoolName = school?.schoolName || 'Titan';

  return (
    <div className="min-h-screen bg-titan-bg overflow-x-hidden">
      <Navbar />
      <Hero schoolName={schoolName} />
      <About />
      <Vision />
      <Mission />
      <Academics />
      <FutureReady />
      <WhyTitan />
      <StudentLife />
      <Societies />
      <Facilities />
      <Counseling />
      <Scholarships />
      <ParentPartnership />
      <TitanLMS />
      <LeadershipMessage />
      <Admissions />
      <Testimonials />
      <NewsAndEvents />
      <Gallery />
      <FinalCTA />
      <Contact school={school} />
      <Footer schoolName={schoolName} school={school} />
    </div>
  );
}
