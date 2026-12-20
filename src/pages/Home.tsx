import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowUp,
  Award,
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
  X,
} from 'lucide-react'
import { supabase, type Certificate, type Education, type Experience, type Project } from '../lib/supabase'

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
  const [certs, setCerts] = useState<Certificate[]>([])
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [educations, setEducations] = useState<Education[]>([])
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
    fetchAllData()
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
  }, [projects, certs, experiences, educations])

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

  async function fetchAllData() {
    setLoading(true)
    const [projRes, certRes, expRes, eduRes] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('certificates').select('*').order('created_at', { ascending: false }),
      supabase.from('experiences').select('*').order('created_at', { ascending: false }),
      supabase.from('educations').select('*').order('created_at', { ascending: false }),
    ])
    if (projRes.data) setProjects(projRes.data)
    if (certRes.data) setCerts(certRes.data)
    if (expRes.data) setExperiences(expRes.data)
    if (eduRes.data) setEducations(eduRes.data)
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
    <div className="min-h-screen bg-stone-950 text-stone-100">
      {/* Header / Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-stone-800/80 bg-stone-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="#hero" className="text-lg font-bold tracking-tight text-white sm:text-xl">
            M. Aljir Riski<span className="text-amber-400">.</span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-stone-300 md:flex">
            <a href="#hero" className="transition hover:text-amber-400">Home</a>
            <a href="#about" className="transition hover:text-amber-400">About</a>
            <a href="#resume" className="transition hover:text-amber-400">Resume</a>
            <a href="#portfolio" className="transition hover:text-amber-400">Portfolio</a>
            <a href="#certificates" className="transition hover:text-amber-400">Certificates</a>
            <a href="#contact" className="transition hover:text-amber-400">Contact</a>
          </nav>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-stone-300 hover:bg-stone-800 md:hidden"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-stone-800 bg-stone-950 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-stone-300">
              <a href="#hero" onClick={() => setMenuOpen(false)} className="py-1 hover:text-amber-400">Home</a>
              <a href="#about" onClick={() => setMenuOpen(false)} className="py-1 hover:text-amber-400">About</a>
              <a href="#resume" onClick={() => setMenuOpen(false)} className="py-1 hover:text-amber-400">Resume</a>
              <a href="#portfolio" onClick={() => setMenuOpen(false)} className="py-1 hover:text-amber-400">Portfolio</a>
              <a href="#certificates" onClick={() => setMenuOpen(false)} className="py-1 hover:text-amber-400">Certificates</a>
              <a href="#contact" onClick={() => setMenuOpen(false)} className="py-1 hover:text-amber-400">Contact</a>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section
        id="hero"
        className="relative flex min-h-screen flex-col items-center justify-start overflow-hidden pt-24 pb-12 md:flex-row md:justify-center md:pt-20 md:pb-0"
      >
        {/* Background fullscreen khusus desktop */}
        <img
          src="/images/ppp.jpg"
          alt="Hero Background"
          className="hidden md:block absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div className="hidden md:block absolute inset-0 bg-gradient-to-b from-stone-950/20 via-stone-950/35 to-stone-950" />

        {/* Teks + tombol (muncul di atas pada mobile, tengah pada desktop) */}
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="mb-4 inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1 text-xs font-medium text-amber-400">
            Informatics Engineering Student · UIN Ar-Raniry
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Hi, I&apos;m M. Aljir Riski
          </h1>
          <p className="mt-4 text-lg text-stone-300 sm:text-2xl">
            I&apos;m a{' '}
            <span className="border-b-2 border-amber-400 font-semibold text-amber-400">
              {TYPED_WORDS[wordIdx].slice(0, subIdx)}
            </span>
            <span className="animate-blink ml-0.5 text-amber-400">|</span>
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#about"
              className="rounded-xl bg-amber-500/90 px-6 py-2.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-400"
            >
              Get Started
            </a>
            <a
              href="https://github.com/aljrriskii"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-stone-900/60 px-5 py-2.5 text-sm font-medium text-stone-200 transition hover:border-amber-400"
            >
              <GitBranch className="h-4 w-4" />
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/aljirriski/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-amber-500/30 bg-stone-900/60 px-5 py-2.5 text-sm font-medium text-stone-200 transition hover:border-amber-400"
            >
              LinkedIn
            </a>
            <a
              href="https://www.instagram.com/aljrriskii/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-amber-500/30 bg-stone-900/60 px-5 py-2.5 text-sm font-medium text-stone-200 transition hover:border-amber-400"
            >
              Instagram
            </a>
          </div>
        </div>

        {/* Foto utuh khusus mobile, diposisikan di bawah teks & tombol */}
        <div className="relative z-10 mt-8 w-full max-w-md px-4 md:hidden">
          <img
            src="/images/ppp.jpg"
            alt="M. Aljir Riski"
            className="h-auto w-full rounded-2xl border border-stone-800/80 object-contain shadow-xl"
          />
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="reveal mb-12 text-center">
          <span className="text-xs font-semibold tracking-widest text-amber-400 uppercase">About Me</span>
          <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">About Me</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-stone-400 sm:text-base">
            I&apos;m an Informatics Engineering student focusing on web development and related technologies.
            Active in HIMA-TI and event committees, turning ideas into practical and user-friendly digital solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Profile Card */}
          <div className="reveal lg:col-span-4">
            <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-6 text-center">
              <div className="relative mx-auto h-32 w-32 overflow-hidden rounded-full border-4 border-amber-500/40">
                <img
                  src="/images/kyy.jpg"
                  alt="M. Aljir Riski"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-4 text-xl font-bold text-white">M. Aljir Riski</h3>
              <p className="text-sm text-amber-400">Junior Web Developer</p>

              <div className="mt-6 grid grid-cols-3 gap-2 border-y border-stone-800 py-4">
                <div>
                  <p className="text-xl font-bold text-white">{projects.length || 0}</p>
                  <p className="text-xs text-stone-400">Projects</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">2+</p>
                  <p className="text-xs text-stone-400">Years</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">{certs.length || 0}</p>
                  <p className="text-xs text-stone-400">Certificates</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-300"
                >
                  <Mail className="h-4 w-4" />
                  Contact Me
                </a>
                <a
                  href="#resume"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 px-4 py-2.5 text-sm font-medium text-stone-200 transition hover:border-amber-400"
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
              <p className="mt-3 text-sm leading-relaxed text-stone-400 sm:text-base">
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
                    className="flex items-start gap-3 rounded-xl border border-stone-800 bg-stone-900/50 p-4"
                  >
                    <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                    <div className="min-w-0">
                      <p className="text-xs text-stone-400">{item.label}</p>
                      <p className="truncate text-sm font-medium text-white">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="skills-block"
              className="reveal rounded-2xl border border-stone-800 bg-stone-900/50 p-6"
            >
              <span className="text-xs font-semibold tracking-widest text-amber-400 uppercase">Core Skills</span>
              <h3 className="mt-1 text-xl font-bold text-white">Technical Proficiency</h3>
              <div className="mt-5 space-y-4">
                {SKILLS.map((skill) => (
                  <div key={skill.name}>
                    <div className="mb-1.5 flex justify-between text-xs font-medium sm:text-sm">
                      <span className="text-amber-400">{skill.name}</span>
                      <span className="text-amber-400">{skill.percent}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-300 transition-all duration-1000 ease-out"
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

      {/* Resume Section (Dinamis dari Supabase) */}
      <section id="resume" className="border-y border-stone-800 bg-stone-900/30 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="reveal mb-12 text-center">
            <span className="text-xs font-semibold tracking-widest text-amber-400 uppercase">Resume</span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Experience &amp; Education</h2>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            {/* Experience */}
            <div className="reveal space-y-4">
              <h3 className="text-xl font-bold text-white">Professional Journey</h3>
              {experiences.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-stone-800 p-6 text-sm text-stone-400">
                  Belum ada data experience.
                </p>
              ) : (
                experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-2xl border border-stone-800 bg-stone-950 p-5 transition hover:border-amber-500/40"
                  >
                    <div className="flex items-start gap-3.5">
                      {exp.logo_url ? (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                          <img src={exp.logo_url} alt={exp.organization ?? exp.title} className="h-full w-full object-contain" />
                        </div>
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                          <Laptop className="h-5 w-5" />
                        </div>
                      )}
                      <div>
                        <h4 className="font-semibold text-white">{exp.title}</h4>
                        {exp.organization && (
                          <p className="mt-0.5 text-sm font-medium text-stone-200">{exp.organization}</p>
                        )}
                        <p className="mt-0.5 text-xs text-amber-400">{exp.period}</p>
                        {exp.description && <p className="mt-2 text-sm text-stone-400">{exp.description}</p>}
                        {exp.tags && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {exp.tags.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-stone-800 bg-stone-900 px-2.5 py-0.5 text-[11px] text-stone-300"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Education Timeline */}
            <div className="reveal">
              <h3 className="mb-4 text-xl font-bold text-white">Academic Background</h3>
              {educations.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-stone-800 p-6 text-sm text-stone-400">
                  Belum ada data education.
                </p>
              ) : (
                <div className="relative space-y-6 border-l border-stone-800 pl-6">
                  {educations.map((edu, idx) => (
                    <div key={edu.id} className="relative rounded-2xl border border-stone-800 bg-stone-950 p-5">
                      <span
                        className={`absolute -left-[33px] top-6 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-stone-950 ${
                          idx === 0 ? 'bg-amber-400' : 'bg-stone-600'
                        }`}
                      />
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          idx === 0 ? 'bg-amber-500/10 text-amber-400' : 'bg-stone-800 text-stone-300'
                        }`}
                      >
                        {edu.period}
                      </span>
                      <h4 className="mt-3 font-semibold text-white">{edu.degree_title}</h4>
                      <p className="text-sm text-stone-300">{edu.institution}</p>
                      {edu.description && <p className="mt-2 text-sm text-stone-400">{edu.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Section (Dinamis dari Supabase) */}
      <section id="portfolio" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold tracking-widest text-amber-400 uppercase">Portfolio</span>
            <h2 className="mt-1 text-3xl font-bold text-white sm:text-4xl">Projects</h2>
            <p className="mt-1 text-sm text-stone-400">
              Kumpulan proyek yang telah saya bangun dan kembangkan.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  activeCategory === cat
                    ? 'bg-amber-400 text-stone-950'
                    : 'border border-amber-500/30 text-stone-300 hover:border-amber-400'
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
              <div key={n} className="h-72 animate-pulse rounded-2xl border border-stone-800 bg-stone-900" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-stone-800 p-12 text-center">
            <p className="text-sm text-stone-400">Belum ada proyek pada kategori ini.</p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="group reveal flex flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/60 transition hover:-transtone-y-1 hover:border-amber-500/40"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-stone-800">
                  {item.image_url ? (
                    <>
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <button
                        onClick={() => setLightboxImg(item.image_url)}
                        className="absolute inset-0 flex items-center justify-center bg-stone-950/60 opacity-0 transition group-hover:opacity-100"
                        aria-label="Preview Image"
                      >
                        <span className="rounded-full bg-amber-400 p-3 text-stone-950">
                          <Plus className="h-5 w-5" />
                        </span>
                      </button>
                    </>
                  ) : (
                    <div className="flex h-full items-center justify-center text-stone-600">
                      <Code2 className="h-10 w-10" />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-400">
                    {item.category}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
                  {item.description && (
                    <p className="mt-2 line-clamp-3 text-sm text-stone-400">{item.description}</p>
                  )}
                  {item.tech_stack && (
                    <p className="mt-3 text-xs font-medium text-stone-500">{item.tech_stack}</p>
                  )}
                  <div className="mt-auto flex items-center gap-4 pt-4">
                    {item.demo_url && (
                      <a
                        href={item.demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300"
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
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-300 hover:text-amber-300"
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

      {/* Certificates Section (Dinamis dari Supabase) */}
      <section id="certificates" className="border-t border-stone-800 bg-stone-900/20 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="reveal mb-10">
            <span className="text-xs font-semibold tracking-widest text-amber-400 uppercase">Licenses &amp; Certifications</span>
            <h2 className="mt-1 text-3xl font-bold text-white sm:text-4xl">Certificates</h2>
            <p className="mt-1 text-sm text-stone-400">
              Sertifikasi, lisensi, dan pelatihan yang telah saya selesaikan.
            </p>
          </div>

          {certs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-800 p-12 text-center">
              <p className="text-sm text-stone-400">Belum ada sertifikat yang ditampilkan.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {certs.map((cert) => (
                <article
                  key={cert.id}
                  className="group reveal flex flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-950 transition hover:-transtone-y-1 hover:border-amber-500/40"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-stone-900">
                    {cert.image_url ? (
                      /\.pdf(\?|$)/i.test(cert.image_url) ? (
                        <div className="relative h-full w-full">
                          <iframe
                            src={`${cert.image_url}#toolbar=0&navpanes=0&scrollbar=0`}
                            title={cert.name}
                            className="h-full w-full border-0"
                          />
                          <a
                            href={cert.image_url}
                            target="_blank"
                            rel="noreferrer"
                            className="absolute inset-0 flex items-center justify-center bg-stone-950/40 opacity-0 transition group-hover:opacity-100"
                            aria-label="Open PDF Certificate"
                          >
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-2 text-xs font-semibold text-stone-950">
                              <ExternalLink className="h-3.5 w-3.5" />
                              Buka PDF
                            </span>
                          </a>
                        </div>
                      ) : (
                        <>
                          <img
                            src={cert.image_url}
                            alt={cert.name}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <button
                            onClick={() => setLightboxImg(cert.image_url)}
                            className="absolute inset-0 flex items-center justify-center bg-stone-950/60 opacity-0 transition group-hover:opacity-100"
                            aria-label="Preview Certificate"
                          >
                            <span className="rounded-full bg-amber-400 p-3 text-stone-950">
                              <Plus className="h-5 w-5" />
                            </span>
                          </button>
                        </>
                      )
                    ) : (
                      <div className="flex h-full items-center justify-center text-stone-700">
                        <Award className="h-10 w-10" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base font-semibold text-white">{cert.name}</h3>
                    <p className="mt-1 text-sm text-amber-400">{cert.issuing_organization}</p>
                    {(cert.issue_month || cert.issue_year) && (
                      <p className="mt-1.5 text-xs text-stone-400">
                        Issued {cert.issue_month} {cert.issue_year}
                        {cert.expiration_year ? ` · Expires ${cert.expiration_month ?? ''} ${cert.expiration_year}` : ''}
                      </p>
                    )}
                    {cert.credential_id && (
                      <p className="mt-1 truncate text-xs text-stone-500">Credential ID: {cert.credential_id}</p>
                    )}
                    {cert.credential_url && (
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-auto inline-flex w-fit items-center gap-1.5 pt-4 text-xs font-medium text-amber-400 hover:text-amber-300"
                      >
                        Show credential <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-stone-800 bg-stone-900/30 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="reveal mb-12 text-center">
            <span className="text-xs font-semibold tracking-widest text-amber-400 uppercase">Contact</span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Get In Touch</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-stone-400">
              I&apos;m open to discussions, collaborations, or new projects.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="reveal space-y-4 lg:col-span-5">
              <a
                href="https://maps.app.goo.gl/wnLnnDLxWkGxhq2v5"
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-4 rounded-2xl border border-stone-800 bg-stone-950 p-5 transition hover:border-amber-500/40"
              >
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <h3 className="font-semibold text-white">Address</h3>
                  <p className="mt-1 text-sm text-stone-400">
                    Jl. Teuku Nyak Arief, Barabung, Kec. Darussalam, Kabupaten Aceh Besar, Aceh
                  </p>
                </div>
              </a>
              <div className="flex items-start gap-4 rounded-2xl border border-stone-800 bg-stone-950 p-5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <h3 className="font-semibold text-white">Call Me</h3>
                  <p className="mt-1 text-sm text-stone-400">+62 822 7808-7304</p>
                </div>
              </div>
              <div className="flex items-start gap-4 rounded-2xl border border-stone-800 bg-stone-950 p-5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <h3 className="font-semibold text-white">Email Me</h3>
                  <p className="mt-1 text-sm text-stone-400">240705164@student.ar-raniry.ac.id</p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="reveal space-y-4 rounded-2xl border border-stone-800 bg-stone-950 p-6 lg:col-span-7"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-amber-500/30 bg-stone-900 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-500"
                />
                <input
                  required
                  type="email"
                  placeholder="Your Email"
                  className="w-full rounded-xl border border-amber-500/30 bg-stone-900 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-500"
                />
              </div>
              <input
                required
                type="text"
                placeholder="Subject"
                className="w-full rounded-xl border border-amber-500/30 bg-stone-900 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-500"
              />
              <textarea
                required
                rows={5}
                placeholder="Message"
                className="w-full rounded-xl border border-amber-500/30 bg-stone-900 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500/90 px-6 py-2.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-400"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
              {formSent && (
                <p className="text-xs text-amber-400">
                  Pesan terkirim (mode demo). Untuk integrasi email langsung, bisa pakai Formspree/EmailJS nanti.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-800 bg-stone-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="text-sm text-stone-400">
            © {new Date().getFullYear()} <strong className="text-white">M. Aljir Riski</strong>. All Rights Reserved.
          </p>
          <div className="flex items-center gap-5 text-sm text-stone-400">
            <a href="https://github.com/aljrriskii" target="_blank" rel="noreferrer" className="hover:text-amber-400">
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/aljirriski/" target="_blank" rel="noreferrer" className="hover:text-amber-400">
              LinkedIn
            </a>
            <a href="https://www.instagram.com/aljrriskii/" target="_blank" rel="noreferrer" className="hover:text-amber-400">
              Instagram
            </a>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/90 p-4 backdrop-blur-sm"
        >
          <button
            onClick={() => setLightboxImg(null)}
            className="absolute right-4 top-4 rounded-full bg-stone-800 p-2 text-white hover:bg-stone-700"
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
          className="fixed bottom-5 right-5 z-40 rounded-full bg-amber-400 p-3 text-stone-950 shadow-lg transition hover:bg-amber-300"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  )
}








