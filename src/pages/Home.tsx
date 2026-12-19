import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUp,
  Briefcase,
  CalendarCheck,
  Code2,
  Download,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Laptop,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { supabase, type Project } from '../lib/supabase'

const TYPED_WORDS = ['Web Developer', 'Front-End Learner', 'Tech Enthusiast', 'Organizer']
const CATEGORIES = ['Semua', 'Web', 'Mobile', 'Sertifikat', 'SysAdmin']

const SKILLS = [
  { name: 'HTML, CSS, JavaScript', percent: 80 },
  { name: 'Python', percent: 75 },
  { name: 'Operating System (Linux & Windows)', percent: 70 },
  { name: 'Git & GitHub', percent: 55 },
  { name: 'Networking', percent: 70 },
]

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [menuOpen, setMenuOpen] = useState(false)
  const [lightboxImg, setLightboxImg] = useState<string | null>(null)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [skillsVisible, setSkillsVisible] = useState(false)

  // Typing animation state
  const [wordIdx, setWordIdx] = useState(0)
  const [subIdx, setSubIdx] = useState(0)
  const [deleting, setDeleting] = useState(false)

  // Contact form state
  const [formSent, setFormSent] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 400)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show')
            if (entry.target.id === 'skills-block') setSkillsVisible(true)
          }
        })
      },
      { threshold: 0.15 }
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [projects])

  useEffect(() => {
    const current = TYPED_WORDS[wordIdx]
    const speed = deleting ? 45 : 90
    const timeout = setTimeout(() => {
      if (!deleting && subIdx === current.length) {
        setTimeout(() => setDeleting(true), 1200)
      } else if (deleting && subIdx === 0) {
        setDeleting(false)
        setWordIdx((prev) => (prev + 1) % TYPED_WORDS.length)
      } else {
        setSubIdx((prev) => prev + (deleting ? -1 : 1))
      }
    }, speed)
    return () => clearTimeout(timeout)
  }, [subIdx, deleting, wordIdx])

  async function fetchProjects() {
    setLoading(true)
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) setProjects(data)
    setLoading(false)
  }

  function handleContactSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormSent(true)
    e.currentTarget.reset()
    setTimeout(() => setFormSent(false), 4000)
  }

  const filtered =
    activeCategory === 'Semua'
      ? projects
      : projects.filter((p) => p.category.toLowerCase() === activeCategory.toLowerCase())

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header / Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="#hero" className="text-lg font-bold tracking-tight text-white sm:text-xl">
            M. Aljir Riski<span className="text-sky-400">.</span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
            <a href="#hero" className="transition hover:text-sky-400">Home</a>
            <a href="#about" className="transition hover:text-sky-400">About</a>
            <a href="#resume" className="transition hover:text-sky-400">Resume</a>
            <a href="#portfolio" className="transition hover:text-sky-400">Portfolio</a>
            <a href="#contact" className="transition hover:text-sky-400">Contact</a>
          </nav>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 md:hidden"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-800 bg-slate-950 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-300">
              <a href="#hero" onClick={() => setMenuOpen(false)} className="py-1 hover:text-sky-400">Home</a>
              <a href="#about" onClick={() => setMenuOpen(false)} className="py-1 hover:text-sky-400">About</a>
              <a href="#resume" onClick={() => setMenuOpen(false)} className="py-1 hover:text-sky-400">Resume</a>
              <a href="#portfolio" onClick={() => setMenuOpen(false)} className="py-1 hover:text-sky-400">Portfolio</a>
              <a href="#contact" onClick={() => setMenuOpen(false)} className="py-1 hover:text-sky-400">Contact</a>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section
        id="hero"
        className="relative flex min-h-screen items-center justify-center overflow-hidden pt-20"
      >
        <img
          src="/images/ppp.jpg"
          alt="Hero Background"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/70 to-slate-950" />

        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="mb-4 inline-block rounded-full border border-sky-500/30 bg-sky-500/10 px-4 py-1 text-xs font-medium text-sky-400">
            Informatics Engineering Student · UIN Ar-Raniry
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Hi, I&apos;m M. Aljir Riski
          </h1>
          <p className="mt-4 text-lg text-slate-300 sm:text-2xl">
            I&apos;m a{' '}
            <span className="border-b-2 border-sky-400 font-semibold text-sky-400">
              {TYPED_WORDS[wordIdx].slice(0, subIdx)}
            </span>
            <span className="animate-blink ml-0.5 text-sky-400">|</span>
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#about"
              className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              Get Started
            </a>
            <a
              href="https://github.com/aljrriskii"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-sky-400"
            >
              <GitBranch className="h-4 w-4" />
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/aljirriski/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-sky-400"
            >
              LinkedIn
            </a>
            <a
              href="https://www.instagram.com/aljrriskii/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-sky-400"
            >
              Instagram
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="reveal mb-12 text-center">
          <span className="text-xs font-semibold tracking-widest text-sky-400 uppercase">About Me</span>
          <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">About Me</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            I&apos;m an Informatics Engineering student focusing on web development and related technologies.
            Active in HIMA-TI and event committees, turning ideas into practical and user-friendly digital solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Profile Card */}
          <div className="reveal lg:col-span-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center">
              <div className="relative mx-auto h-32 w-32 overflow-hidden rounded-full border-4 border-sky-500/40">
                <img
                  src="/images/kyy.jpg"
                  alt="M. Aljir Riski"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-4 text-xl font-bold text-white">M. Aljir Riski</h3>
              <p className="text-sm text-sky-400">Junior Web Developer</p>

              <div className="mt-6 grid grid-cols-3 gap-2 border-y border-slate-800 py-4">
                <div>
                  <p className="text-xl font-bold text-white">{projects.length || 8}</p>
                  <p className="text-xs text-slate-400">Projects</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">2+</p>
                  <p className="text-xs text-slate-400">Years</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">3</p>
                  <p className="text-xs text-slate-400">Awards</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                >
                  <Mail className="h-4 w-4" />
                  Contact Me
                </a>
                <a
                  href="#resume"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-sky-400"
                >
                  <Download className="h-4 w-4" />
                  View Resume
                </a>
              </div>
            </div>
          </div>

          {/* Bio, Details & Skills */}
          <div className="space-y-8 lg:col-span-8">
            <div className="reveal">
              <h3 className="text-2xl font-bold text-white">Transforming Ideas into Digital Solutions</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                I turn ideas into clean, functional digital solutions. I focus on structured design,
                practical features, and user-friendly results. My experience in organization and small
                projects helps me build with clarity, responsibility, and consistency.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { icon: Briefcase, label: 'Experience', value: 'Student Projects' },
                  { icon: GraduationCap, label: 'Degree', value: 'Informatics Engineering (Ongoing)' },
                  { icon: MapPin, label: 'Based In', value: 'Aceh, Indonesia' },
                  { icon: Mail, label: 'Email', value: '240705164@student.ar-raniry.ac.id' },
                  { icon: Phone, label: 'Phone', value: '+62 822 7808-7304' },
                  { icon: CalendarCheck, label: 'Availability', value: 'Open to Learn & Work' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4"
                  >
                    <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">{item.label}</p>
                      <p className="truncate text-sm font-medium text-white">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="skills-block"
              className="reveal rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
            >
              <span className="text-xs font-semibold tracking-widest text-sky-400 uppercase">Core Skills</span>
              <h3 className="mt-1 text-xl font-bold text-white">Technical Proficiency</h3>
              <div className="mt-5 space-y-4">
                {SKILLS.map((skill) => (
                  <div key={skill.name}>
                    <div className="mb-1.5 flex justify-between text-xs font-medium sm:text-sm">
                      <span className="text-slate-200">{skill.name}</span>
                      <span className="text-sky-400">{skill.percent}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-1000 ease-out"
                        style={{ width: skillsVisible ? `${skill.percent}%` : '0%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Resume Section */}
      <section id="resume" className="border-y border-slate-800 bg-slate-900/30 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="reveal mb-12 text-center">
            <span className="text-xs font-semibold tracking-widest text-sky-400 uppercase">Resume</span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Experience &amp; Education</h2>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            {/* Experience */}
            <div className="reveal space-y-4">
              <h3 className="text-xl font-bold text-white">Professional Journey</h3>
              {[
                {
                  icon: Laptop,
                  title: 'Freelance & Personal Projects',
                  period: '2024 - Present',
                  desc: 'Developed small-scale websites, apps, and practice systems to sharpen coding and real-world problem-solving.',
                  tags: ['Teamwork', 'Communication', 'Problem-Solving'],
                },
                {
                  icon: Wrench,
                  title: 'IT Support Activities',
                  period: '2021 - Present',
                  desc: 'Assisted peers with laptop troubleshooting, OS installation, and basic networking setup.',
                  tags: ['Hardware', 'OS', 'Troubleshooting'],
                },
                {
                  icon: Users,
                  title: 'Campus Activities & Volunteering IT',
                  period: '2024 - Present',
                  desc: 'Supported campus events with equipment management, logistics, setup, and technical troubleshooting.',
                  tags: ['HIMA-TI', 'Logistics', 'Event IT'],
                },
              ].map((exp) => (
                <div
                  key={exp.title}
                  className="rounded-2xl border border-slate-800 bg-slate-950 p-5 transition hover:border-sky-500/50"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-sky-500/10 p-2.5 text-sky-400">
                      <exp.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">{exp.title}</h4>
                      <p className="text-xs text-sky-400">{exp.period}</p>
                      <p className="mt-2 text-sm text-slate-400">{exp.desc}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {exp.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-0.5 text-[11px] text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Education Timeline */}
            <div className="reveal">
              <h3 className="mb-4 text-xl font-bold text-white">Academic Background</h3>
              <div className="relative space-y-6 border-l border-slate-800 pl-6">
                <div className="relative rounded-2xl border border-slate-800 bg-slate-950 p-5">
                  <span className="absolute -left-[33px] top-6 flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 ring-4 ring-slate-950" />
                  <span className="rounded-full bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-400">
                    2024 - Present · Bachelor
                  </span>
                  <h4 className="mt-3 font-semibold text-white">Bachelor of Informatics Engineering</h4>
                  <p className="text-sm text-slate-300">UIN Ar-Raniry Banda Aceh</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Web Development, Networking, Operating Systems, Database Fundamentals.
                  </p>
                </div>

                <div className="relative rounded-2xl border border-slate-800 bg-slate-950 p-5">
                  <span className="absolute -left-[33px] top-6 flex h-4 w-4 items-center justify-center rounded-full bg-slate-600 ring-4 ring-slate-950" />
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                    2021 - 2023
                  </span>
                  <h4 className="mt-3 font-semibold text-white">Software Engineering Department</h4>
                  <p className="text-sm text-slate-300">State Vocational High School 1 Al Mubarkeya</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Three-year vocational program focused on software development, programming fundamentals, and practical IT skills.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Section (Supabase CRUD) */}
      <section id="portfolio" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold tracking-widest text-sky-400 uppercase">Portfolio</span>
            <h2 className="mt-1 text-3xl font-bold text-white sm:text-4xl">Projects &amp; Certificates</h2>
            <p className="mt-1 text-sm text-slate-400">
              Kumpulan proyek dan sertifikasi yang telah saya selesaikan.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  activeCategory === cat
                    ? 'bg-sky-500 text-slate-950'
                    : 'border border-slate-700 text-slate-300 hover:border-sky-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 animate-pulse rounded-2xl border border-slate-800 bg-slate-900" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-800 p-12 text-center">
            <p className="text-sm text-slate-400">
              Belum ada proyek atau sertifikat pada kategori ini.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="group reveal flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 transition hover:-translate-y-1 hover:border-sky-500/50"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-800">
                  {item.image_url ? (
                    <>
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <button
                        onClick={() => setLightboxImg(item.image_url)}
                        className="absolute inset-0 flex items-center justify-center bg-slate-950/60 opacity-0 transition group-hover:opacity-100"
                        aria-label="Preview Image"
                      >
                        <span className="rounded-full bg-sky-500 p-3 text-slate-950">
                          <Plus className="h-5 w-5" />
                        </span>
                      </button>
                    </>
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-600">
                      <Code2 className="h-10 w-10" />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded-full bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-400">
                    {item.category}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
                  {item.description && (
                    <p className="mt-2 line-clamp-3 text-sm text-slate-400">{item.description}</p>
                  )}
                  {item.tech_stack && (
                    <p className="mt-3 text-xs font-medium text-slate-500">{item.tech_stack}</p>
                  )}
                  <div className="mt-auto flex items-center gap-4 pt-4">
                    {item.demo_url && (
                      <a
                        href={item.demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Live Demo
                      </a>
                    )}
                    {item.repo_url && (
                      <a
                        href={item.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
                      >
                        <GitBranch className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-slate-800 bg-slate-900/30 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="reveal mb-12 text-center">
            <span className="text-xs font-semibold tracking-widest text-sky-400 uppercase">Contact</span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Get In Touch</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
              I&apos;m open to discussions, collaborations, or new projects.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="reveal space-y-4 lg:col-span-5">
              <a
                href="https://maps.app.goo.gl/wnLnnDLxWkGxhq2v5"
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-4 rounded-2xl border border-slate-800 bg-slate-950 p-5 transition hover:border-sky-500/50"
              >
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                <div>
                  <h3 className="font-semibold text-white">Address</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Jl. Teuku Nyak Arief, Barabung, Kec. Darussalam, Kabupaten Aceh Besar, Aceh
                  </p>
                </div>
              </a>
              <div className="flex items-start gap-4 rounded-2xl border border-slate-800 bg-slate-950 p-5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                <div>
                  <h3 className="font-semibold text-white">Call Me</h3>
                  <p className="mt-1 text-sm text-slate-400">+62 822 7808-7304</p>
                </div>
              </div>
              <div className="flex items-start gap-4 rounded-2xl border border-slate-800 bg-slate-950 p-5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                <div>
                  <h3 className="font-semibold text-white">Email Me</h3>
                  <p className="mt-1 text-sm text-slate-400">240705164@student.ar-raniry.ac.id</p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="reveal space-y-4 rounded-2xl border border-slate-800 bg-slate-950 p-6 lg:col-span-7"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
                />
                <input
                  required
                  type="email"
                  placeholder="Your Email"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
                />
              </div>
              <input
                required
                type="text"
                placeholder="Subject"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
              />
              <textarea
                required
                rows={5}
                placeholder="Message"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
              {formSent && (
                <p className="text-xs text-sky-400">
                  Pesan terkirim (mode demo). Untuk integrasi email langsung, bisa pakai Formspree/EmailJS nanti.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()} <strong className="text-white">M. Aljir Riski</strong>. All Rights Reserved.
          </p>
          <div className="flex items-center gap-5 text-sm text-slate-400">
            <a href="https://github.com/aljrriskii" target="_blank" rel="noreferrer" className="hover:text-sky-400">
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/aljirriski/" target="_blank" rel="noreferrer" className="hover:text-sky-400">
              LinkedIn
            </a>
            <a href="https://www.instagram.com/aljrriskii/" target="_blank" rel="noreferrer" className="hover:text-sky-400">
              Instagram
            </a>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
        >
          <button
            onClick={() => setLightboxImg(null)}
            className="absolute right-4 top-4 rounded-full bg-slate-800 p-2 text-white hover:bg-slate-700"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxImg}
            alt="Preview"
            className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}

      {/* Scroll to Top */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-5 right-5 z-40 rounded-full bg-sky-500 p-3 text-slate-950 shadow-lg transition hover:bg-sky-400"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  )
}

