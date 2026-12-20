import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Award, Briefcase, ExternalLink, FolderKanban, GraduationCap, LogOut, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { supabase, type Certificate, type Education, type Experience, type Project } from '../lib/supabase'

const CATEGORIES = ['Web', 'Mobile', 'Sertifikat', 'SysAdmin']
const EXP_TAG_OPTIONS = [
  'Teamwork', 'Communication', 'Problem-Solving',
  'Leadership', 'Hardware', 'OS', 'Troubleshooting',
  'Networking', 'HIMA-TI', 'Logistics', 'Event IT',
  'Web Development', 'UI/UX', 'Design',
]
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const YEARS = Array.from({ length: 20 }, (_, i) => String(new Date().getFullYear() + 5 - i))
const BUCKET = 'portfolio-images'

export default function Admin() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const [activeTab, setActiveTab] = useState<'certificates' | 'projects' | 'resume'>('resume')
  const [statusMsg, setStatusMsg] = useState('')
  const [saving, setSaving] = useState(false)

  // State Projects
  const [projects, setProjects] = useState<Project[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Web')
  const [description, setDescription] = useState('')
  const [techStack, setTechStack] = useState('')
  const [demoUrl, setDemoUrl] = useState('')
  const [repoUrl, setRepoUrl] = useState('')
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)

  // State Certificates
  const [certs, setCerts] = useState<Certificate[]>([])
  const [editingCertId, setEditingCertId] = useState<string | null>(null)
  const [certName, setCertName] = useState('')
  const [issuingOrg, setIssuingOrg] = useState('')
  const [issueMonth, setIssueMonth] = useState('')
  const [issueYear, setIssueYear] = useState('')
  const [expMonth, setExpMonth] = useState('')
  const [expYear, setExpYear] = useState('')
  const [credentialId, setCredentialId] = useState('')
  const [credentialUrl, setCredentialUrl] = useState('')
  const [currentCertImg, setCurrentCertImg] = useState<string | null>(null)
  const [certFile, setCertFile] = useState<File | null>(null)

  // State Experiences (Professional Journey)
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [editingExpId, setEditingExpId] = useState<string | null>(null)
  const [expTitle, setExpTitle] = useState('')
  const [expOrg, setExpOrg] = useState('')
  const [expLogoUrl, setExpLogoUrl] = useState<string | null>(null)
  const [expLogoFile, setExpLogoFile] = useState<File | null>(null)
  const [expPeriod, setExpPeriod] = useState('')
  const [expDesc, setExpDesc] = useState('')
  const [expTags, setExpTags] = useState('')
  const [customTag, setCustomTag] = useState('')

  // State Educations (Academic Background)
  const [educations, setEducations] = useState<Education[]>([])
  const [editingEduId, setEditingEduId] = useState<string | null>(null)
  const [eduDegree, setEduDegree] = useState('')
  const [eduInst, setEduInst] = useState('')
  const [eduPeriod, setEduPeriod] = useState('')
  const [eduDesc, setEduDesc] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSessionEmail(data.session?.user.email ?? null)
      setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email ?? null)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (sessionEmail) {
      fetchProjects()
      fetchCerts()
      fetchExperiences()
      fetchEducations()
    }
  }, [sessionEmail])

  async function fetchProjects() {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
    if (data) setProjects(data)
  }

  async function fetchCerts() {
    const { data } = await supabase.from('certificates').select('*').order('created_at', { ascending: false })
    if (data) setCerts(data)
  }

  async function fetchExperiences() {
    const { data } = await supabase.from('experiences').select('*').order('created_at', { ascending: false })
    if (data) setExperiences(data)
  }

  async function fetchEducations() {
    const { data } = await supabase.from('educations').select('*').order('created_at', { ascending: false })
    if (data) setEducations(data)
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault()
    setAuthError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setAuthError(error.message)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  function extractStoragePath(url: string) {
    const marker = `/storage/v1/object/public/${BUCKET}/`
    const idx = url.indexOf(marker)
    return idx !== -1 ? url.slice(idx + marker.length) : null
  }

  async function uploadImage(file: File, folder = '') {
    const ext = file.name.split('.').pop()
    const fileName = `${folder}${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from(BUCKET).upload(fileName, file)
    if (error) throw error
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName)
    return data.publicUrl
  }

  // --- Handlers Projects ---
  function resetProjectForm() {
    setEditingId(null); setTitle(''); setCategory('Web'); setDescription('')
    setTechStack(''); setDemoUrl(''); setRepoUrl(''); setCurrentImageUrl(null); setImageFile(null)
  }

  function startEditProject(item: Project) {
    setActiveTab('projects'); setEditingId(item.id); setTitle(item.title)
    setCategory(item.category); setDescription(item.description ?? '')
    setTechStack(item.tech_stack ?? ''); setDemoUrl(item.demo_url ?? '')
    setRepoUrl(item.repo_url ?? ''); setCurrentImageUrl(item.image_url); setImageFile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleProjectSubmit(e: FormEvent) {
    e.preventDefault(); setSaving(true); setStatusMsg('')
    try {
      let imageUrl = currentImageUrl
      if (imageFile) {
        if (currentImageUrl) {
          const oldPath = extractStoragePath(currentImageUrl)
          if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath])
        }
        imageUrl = await uploadImage(imageFile)
      }
      const payload = {
        title: title.trim(), category,
        description: description.trim() || null, tech_stack: techStack.trim() || null,
        demo_url: demoUrl.trim() || null, repo_url: repoUrl.trim() || null, image_url: imageUrl,
      }
      if (editingId) {
        const { error } = await supabase.from('projects').update(payload).eq('id', editingId)
        if (error) throw error
        setStatusMsg('Project berhasil diperbarui.')
      } else {
        const { error } = await supabase.from('projects').insert(payload)
        if (error) throw error
        setStatusMsg('Project baru berhasil ditambahkan.')
      }
      resetProjectForm(); await fetchProjects()
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal menyimpan project.')
    } finally { setSaving(false) }
  }

  async function handleDeleteProject(item: Project) {
    if (!window.confirm(`Hapus project "${item.title}"?`)) return
    if (item.image_url) {
      const path = extractStoragePath(item.image_url)
      if (path) await supabase.storage.from(BUCKET).remove([path])
    }
    const { error } = await supabase.from('projects').delete().eq('id', item.id)
    if (!error) { setStatusMsg('Project berhasil dihapus.'); fetchProjects() }
  }

  // --- Handlers Certificates ---
  function resetCertForm() {
    setEditingCertId(null); setCertName(''); setIssuingOrg('')
    setIssueMonth(''); setIssueYear(''); setExpMonth(''); setExpYear('')
    setCredentialId(''); setCredentialUrl(''); setCurrentCertImg(null); setCertFile(null)
  }

  function startEditCert(item: Certificate) {
    setActiveTab('certificates'); setEditingCertId(item.id)
    setCertName(item.name); setIssuingOrg(item.issuing_organization)
    setIssueMonth(item.issue_month ?? ''); setIssueYear(item.issue_year ?? '')
    setExpMonth(item.expiration_month ?? ''); setExpYear(item.expiration_year ?? '')
    setCredentialId(item.credential_id ?? ''); setCredentialUrl(item.credential_url ?? '')
    setCurrentCertImg(item.image_url); setCertFile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleCertSubmit(e: FormEvent) {
    e.preventDefault(); setSaving(true); setStatusMsg('')
    try {
      let imageUrl = currentCertImg
      if (certFile) {
        if (currentCertImg) {
          const oldPath = extractStoragePath(currentCertImg)
          if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath])
        }
        imageUrl = await uploadImage(certFile, 'certificates/')
      }
      const payload = {
        name: certName.trim(),
        issuing_organization: issuingOrg.trim(),
        issue_month: issueMonth || null,
        issue_year: issueYear || null,
        expiration_month: expMonth || null,
        expiration_year: expYear || null,
        credential_id: credentialId.trim() || null,
        credential_url: credentialUrl.trim() || null,
        image_url: imageUrl,
      }
      if (editingCertId) {
        const { error } = await supabase.from('certificates').update(payload).eq('id', editingCertId)
        if (error) throw error
        setStatusMsg('Sertifikat berhasil diperbarui.')
      } else {
        const { error } = await supabase.from('certificates').insert(payload)
        if (error) throw error
        setStatusMsg('Sertifikat baru berhasil ditambahkan.')
      }
      resetCertForm(); await fetchCerts()
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal menyimpan sertifikat.')
    } finally { setSaving(false) }
  }

  async function handleDeleteCert(item: Certificate) {
    if (!window.confirm(`Hapus sertifikat "${item.name}"?`)) return
    if (item.image_url) {
      const path = extractStoragePath(item.image_url)
      if (path) await supabase.storage.from(BUCKET).remove([path])
    }
    const { error } = await supabase.from('certificates').delete().eq('id', item.id)
    if (!error) { setStatusMsg('Sertifikat berhasil dihapus.'); fetchCerts() }
  }

  // --- Handlers Experiences ---
  function toggleExpTag(tag: string) {
    const current = expTags ? expTags.split(',').map((t) => t.trim()).filter(Boolean) : []
    const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]
    setExpTags(next.join(', '))
  }

  function addCustomExpTag() {
    const trimmed = customTag.trim()
    if (!trimmed) return
    const current = expTags ? expTags.split(',').map((t) => t.trim()).filter(Boolean) : []
    if (!current.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setExpTags([...current, trimmed].join(', '))
    }
    setCustomTag('')
  }

  function resetExpForm() {
    setCustomTag('')
    setEditingExpId(null); setExpTitle(''); setExpOrg(''); setExpLogoUrl(null); setExpLogoFile(null); setExpOrg(''); setExpLogoUrl(null); setExpLogoFile(null); setExpPeriod(''); setExpDesc(''); setExpTags('')
  }

  function startEditExp(item: Experience) {
    setEditingExpId(item.id); setExpTitle(item.title); setExpOrg(item.organization ?? ''); setExpLogoUrl(item.logo_url ?? null); setExpLogoFile(null); setExpOrg(item.organization ?? ''); setExpLogoUrl(item.logo_url ?? null); setExpLogoFile(null); setExpPeriod(item.period)
    setExpDesc(item.description ?? ''); setExpTags(item.tags ?? '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleExpSubmit(e: FormEvent) {
    e.preventDefault(); setSaving(true); setStatusMsg('')
    try {
      let logoUrl = expLogoUrl
      if (expLogoFile) {
        if (expLogoUrl) {
          const oldPath = extractStoragePath(expLogoUrl)
          if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath])
        }
        logoUrl = await uploadImage(expLogoFile, 'logos/')
      }
      const payload = {
        title: expTitle.trim(),
        organization: expOrg.trim() || null,
        logo_url: logoUrl,
        period: expPeriod.trim(),
        description: expDesc.trim() || null,
        tags: expTags.trim() || null,
      }
      if (editingExpId) {
        const { error } = await supabase.from('experiences').update(payload).eq('id', editingExpId)
        if (error) throw error
        setStatusMsg('Experience berhasil diperbarui.')
      } else {
        const { error } = await supabase.from('experiences').insert(payload)
        if (error) throw error
        setStatusMsg('Experience baru berhasil ditambahkan.')
      }
      resetExpForm(); await fetchExperiences()
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal menyimpan experience.')
    } finally { setSaving(false) }
  }

  async function handleDeleteExp(item: Experience) {
    if (!window.confirm(`Hapus experience "${item.title}"?`)) return
    const { error } = await supabase.from('experiences').delete().eq('id', item.id)
    if (!error) { setStatusMsg('Experience berhasil dihapus.'); fetchExperiences() }
  }

  // --- Handlers Educations ---
  function resetEduForm() {
    setEditingEduId(null); setEduDegree(''); setEduInst(''); setEduPeriod(''); setEduDesc('')
  }

  function startEditEdu(item: Education) {
    setEditingEduId(item.id); setEduDegree(item.degree_title); setEduInst(item.institution)
    setEduPeriod(item.period); setEduDesc(item.description ?? '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleEduSubmit(e: FormEvent) {
    e.preventDefault(); setSaving(true); setStatusMsg('')
    try {
      const payload = {
        degree_title: eduDegree.trim(),
        institution: eduInst.trim(),
        period: eduPeriod.trim(),
        description: eduDesc.trim() || null,
      }
      if (editingEduId) {
        const { error } = await supabase.from('educations').update(payload).eq('id', editingEduId)
        if (error) throw error
        setStatusMsg('Education berhasil diperbarui.')
      } else {
        const { error } = await supabase.from('educations').insert(payload)
        if (error) throw error
        setStatusMsg('Education baru berhasil ditambahkan.')
      }
      resetEduForm(); await fetchEducations()
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal menyimpan education.')
    } finally { setSaving(false) }
  }

  async function handleDeleteEdu(item: Education) {
    if (!window.confirm(`Hapus education "${item.degree_title}"?`)) return
    const { error } = await supabase.from('educations').delete().eq('id', item.id)
    if (!error) { setStatusMsg('Education berhasil dihapus.'); fetchEducations() }
  }

  if (authLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-stone-950 text-stone-400">Memuat...</div>
  }

  if (!sessionEmail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-950 px-4 text-stone-100">
        <div className="w-full max-w-md rounded-2xl border border-stone-800 bg-stone-900 p-6 sm:p-8">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-amber-400">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Portofolio
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-white">Login Admin</h1>
          <p className="mt-1 text-sm text-stone-400">Masuk untuk mengelola portofolio, sertifikat &amp; resume.</p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-300">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-300">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-500" />
            </div>
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button type="submit" className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-300 transition">
              Masuk
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100">
      <header className="border-b border-stone-800 bg-stone-950/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-amber-400">
              <ArrowLeft className="h-4 w-4" /> Portofolio
            </Link>
            <span className="text-stone-700">/</span>
            <h1 className="text-sm font-semibold text-white">Dashboard Admin</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-stone-400 sm:inline">{sessionEmail}</span>
            <button onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 px-3 py-1.5 text-xs text-amber-400 hover:border-rose-500 hover:text-rose-400 transition">
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Tab Switcher */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-stone-800 pb-3">
          <button onClick={() => { setActiveTab('resume'); setStatusMsg('') }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeTab === 'resume' ? 'bg-amber-400 text-stone-950' : 'border border-amber-500/30 text-stone-300 hover:border-amber-400'
            }`}>
            <Briefcase className="h-4 w-4" /> Resume ({experiences.length + educations.length})
          </button>
          <button onClick={() => { setActiveTab('certificates'); setStatusMsg('') }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeTab === 'certificates' ? 'bg-amber-400 text-stone-950' : 'border border-amber-500/30 text-stone-300 hover:border-amber-400'
            }`}>
            <Award className="h-4 w-4" /> Lisensi &amp; Sertifikat ({certs.length})
          </button>
          <button onClick={() => { setActiveTab('projects'); setStatusMsg('') }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeTab === 'projects' ? 'bg-amber-400 text-stone-950' : 'border border-amber-500/30 text-stone-300 hover:border-amber-400'
            }`}>
            <FolderKanban className="h-4 w-4" /> Projects ({projects.length})
          </button>
        </div>

        {statusMsg && <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-white">{statusMsg}</p>}

        {activeTab === 'resume' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Kolom Experience */}
            <section className="space-y-5">
              <form onSubmit={handleExpSubmit} className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                    <Briefcase className="h-5 w-5 text-amber-400" />
                    {editingExpId ? 'Edit Experience' : 'Tambah Experience'}
                  </h2>
                  {editingExpId && (
                    <button type="button" onClick={resetExpForm} className="text-xs text-stone-400 hover:text-amber-300">Batal</button>
                  )}
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Judul / Peran *</label>
                    <input required value={expTitle} onChange={(e) => setExpTitle(e.target.value)}
                      placeholder="Contoh: Freelance & Personal Projects"
                      className="mt-1 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Nama Lembaga / Perusahaan</label>
                    <input value={expOrg} onChange={(e) => setExpOrg(e.target.value)}
                      placeholder="Contoh: PT PP (Persero) Tbk"
                      className="mt-1 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Logo Lembaga (Opsional)</label>
                    <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-700 bg-stone-950 px-3.5 py-2 text-xs text-stone-400 hover:border-amber-500">
                      <Upload className="h-4 w-4 text-amber-400" />
                      <span className="truncate">{expLogoFile ? expLogoFile.name : expLogoUrl ? 'Ganti logo tersimpan...' : 'Upload logo (PNG/JPG/WebP)...'}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => setExpLogoFile(e.target.files?.[0] ?? null)} />
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Nama Lembaga / Perusahaan</label>
                    <input value={expOrg} onChange={(e) => setExpOrg(e.target.value)}
                      placeholder="Contoh: PT PP (Persero) Tbk"
                      className="mt-1 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Logo Lembaga (Opsional)</label>
                    <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-700 bg-stone-950 px-3.5 py-2 text-xs text-stone-400 hover:border-amber-500">
                      <Upload className="h-4 w-4 text-amber-400" />
                      <span className="truncate">{expLogoFile ? expLogoFile.name : expLogoUrl ? 'Ganti logo tersimpan...' : 'Upload logo (PNG/JPG/WebP)...'}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => setExpLogoFile(e.target.files?.[0] ?? null)} />
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Periode *</label>
                    <input required value={expPeriod} onChange={(e) => setExpPeriod(e.target.value)}
                      placeholder="Contoh: 2024 - Present"
                      className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Deskripsi</label>
                    <textarea rows={3} value={expDesc} onChange={(e) => setExpDesc(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Tags (pilih satu atau lebih)</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {Array.from(
                        new Set([
                          ...EXP_TAG_OPTIONS,
                          ...expTags.split(',').map((t) => t.trim()).filter(Boolean),
                        ])
                      ).map((tag) => {
                        const selected = expTags.split(',').map((t) => t.trim()).includes(tag)
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleExpTag(tag)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                              selected
                                ? 'border-amber-400 bg-amber-400 text-stone-950'
                                : 'border-amber-500/30 bg-stone-950 text-stone-300 hover:border-amber-500'
                            }`}
                          >
                            {selected ? '✓ ' : '+ '}{tag}
                          </button>
                        )
                      })}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={customTag}
                        onChange={(e) => setCustomTag(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addCustomExpTag()
                          }
                        }}
                        placeholder="Lain-lain: ketik tag baru lalu Enter..."
                        className="flex-1 rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={addCustomExpTag}
                        className="rounded-xl border border-amber-500/30 bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-amber-400 transition hover:border-amber-400 hover:text-amber-400"
                      >
                        Tambah
                      </button>
                    </div>
                  </div>
                  <button type="submit" disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-300 disabled:opacity-50 transition">
                    <Plus className="h-4 w-4" />
                    {editingExpId ? 'Simpan Perubahan' : 'Tambah Experience'}
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {experiences.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
                    <h3 className="font-semibold text-white">{item.title}</h3>{item.organization && <p className="text-xs font-medium text-stone-300">{item.organization}</p>}<p className="text-xs text-amber-400">{item.period}</p>
                    {item.description && <p className="mt-1.5 text-sm text-stone-400">{item.description}</p>}
                    {item.tags && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {item.tags.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                          <span key={tag} className="rounded-full border border-amber-500/30 px-2 py-0.5 text-[11px] text-stone-300">{tag}</span>
                        ))}
                      </div>
                    )}
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => startEditExp(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 py-1.5 text-xs text-amber-400 hover:border-amber-400">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button onClick={() => handleDeleteExp(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 py-1.5 text-xs text-rose-400 hover:border-rose-500">
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Kolom Education */}
            <section className="space-y-5">
              <form onSubmit={handleEduSubmit} className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                    <GraduationCap className="h-5 w-5 text-amber-400" />
                    {editingEduId ? 'Edit Education' : 'Tambah Education'}
                  </h2>
                  {editingEduId && (
                    <button type="button" onClick={resetEduForm} className="text-xs text-stone-400 hover:text-amber-300">Batal</button>
                  )}
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Jurusan / Gelar *</label>
                    <input required value={eduDegree} onChange={(e) => setEduDegree(e.target.value)}
                      placeholder="Contoh: Bachelor of Informatics Engineering"
                      className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Kampus / Sekolah *</label>
                    <input required value={eduInst} onChange={(e) => setEduInst(e.target.value)}
                      placeholder="Contoh: UIN Ar-Raniry Banda Aceh"
                      className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Periode *</label>
                    <input required value={eduPeriod} onChange={(e) => setEduPeriod(e.target.value)}
                      placeholder="Contoh: 2024 - Present · Bachelor"
                      className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-300">Deskripsi</label>
                    <textarea rows={3} value={eduDesc} onChange={(e) => setEduDesc(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                  </div>
                  <button type="submit" disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-300 disabled:opacity-50 transition">
                    <Plus className="h-4 w-4" />
                    {editingEduId ? 'Simpan Perubahan' : 'Tambah Education'}
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {educations.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
                    <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-400">{item.period}</span>
                    <h3 className="mt-2 font-semibold text-white">{item.degree_title}</h3>
                    <p className="text-sm text-stone-300">{item.institution}</p>
                    {item.description && <p className="mt-1.5 text-sm text-stone-400">{item.description}</p>}
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => startEditEdu(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 py-1.5 text-xs text-amber-400 hover:border-amber-400">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button onClick={() => handleDeleteEdu(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 py-1.5 text-xs text-rose-400 hover:border-rose-500">
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'certificates' && (
          <>
            <form onSubmit={handleCertSubmit} className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">
                  {editingCertId ? 'Edit Lisensi / Sertifikat' : 'Add license or certification'}
                </h2>
                {editingCertId && (
                  <button type="button" onClick={resetCertForm} className="text-xs text-stone-400 hover:text-amber-300">
                    Batal Edit
                  </button>
                )}
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-300">Name *</label>
                  <input required value={certName} onChange={(e) => setCertName(e.target.value)}
                    placeholder="Contoh: Belajar Dasar Pemrograman Web"
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-300">Issuing organization *</label>
                  <input required value={issuingOrg} onChange={(e) => setIssuingOrg(e.target.value)}
                    placeholder="Contoh: Dicoding Indonesia / Coursera / Microsoft"
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Issue date (Month)</label>
                  <select value={issueMonth} onChange={(e) => setIssueMonth(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500">
                    <option value="">Month</option>
                    {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Issue date (Year)</label>
                  <select value={issueYear} onChange={(e) => setIssueYear(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500">
                    <option value="">Year</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Expiration date (Month)</label>
                  <select value={expMonth} onChange={(e) => setExpMonth(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500">
                    <option value="">Month (Opsional)</option>
                    {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Expiration date (Year)</label>
                  <select value={expYear} onChange={(e) => setExpYear(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500">
                    <option value="">Year (Opsional)</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Credential ID (Opsional)</label>
                  <input maxLength={80} value={credentialId} onChange={(e) => setCredentialId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Credential URL (Opsional)</label>
                  <input type="url" value={credentialUrl} onChange={(e) => setCredentialUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-300">Upload Sertifikat (Gambar / PDF)</label>
                  <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-amber-500/30 bg-stone-950 px-3.5 py-3 text-xs text-stone-400 hover:border-amber-500">
                    <Upload className="h-4 w-4 text-amber-400" />
                    <span className="truncate">{certFile ? certFile.name : 'Pilih file sertifikat (JPG/PNG/WebP/PDF)...'}</span>
                    <input type="file" accept="image/*,application/pdf,.pdf" className="hidden" onChange={(e) => setCertFile(e.target.files?.[0] ?? null)} />
                  </label>
                </div>
              </div>
              <div className="mt-5">
                <button type="submit" disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-300 disabled:opacity-50 transition">
                  <Plus className="h-4 w-4" />
                  {saving ? 'Menyimpan...' : editingCertId ? 'Simpan Perubahan' : 'Simpan Sertifikat'}
                </button>
              </div>
            </form>

            <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certs.map((item) => (
                <div key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/60">
                  {item.image_url && <img src={item.image_url} alt={item.name} className="aspect-video w-full object-cover" />}
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-semibold text-white">{item.name}</h3>
                    <p className="mt-0.5 text-sm text-amber-400">{item.issuing_organization}</p>
                    {item.credential_url && (
                      <a href={item.credential_url} target="_blank" rel="noreferrer"
                        className="mt-2 inline-flex w-fit items-center gap-1 rounded-full border border-amber-500/30 px-3 py-1 text-xs text-amber-400 hover:border-amber-400">
                        Show credential <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <div className="mt-auto flex items-center gap-2 pt-4">
                      <button onClick={() => startEditCert(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 py-1.5 text-xs text-amber-400 hover:border-amber-400">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button onClick={() => handleDeleteCert(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 py-1.5 text-xs text-rose-400 hover:border-rose-500">
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        {activeTab === 'projects' && (
          <>
            <form onSubmit={handleProjectSubmit} className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">{editingId ? 'Edit Project' : 'Tambah Project Baru'}</h2>
                {editingId && (
                  <button type="button" onClick={resetProjectForm} className="text-xs text-stone-400 hover:text-amber-300">
                    Batal Edit
                  </button>
                )}
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-stone-300">Judul Project</label>
                  <input required value={title} onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Kategori</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-300">Deskripsi</label>
                  <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Tech Stack</label>
                  <input value={techStack} onChange={(e) => setTechStack(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">Upload Gambar</label>
                  <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-amber-500/30 bg-stone-950 px-3.5 py-2 text-xs text-stone-400 hover:border-amber-500">
                    <Upload className="h-4 w-4 text-amber-400" />
                    <span className="truncate">{imageFile ? imageFile.name : 'Pilih file gambar...'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">URL Demo (Opsional)</label>
                  <input type="url" value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-300">URL Repo GitHub (Opsional)</label>
                  <input type="url" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-amber-500/30 bg-stone-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500" />
                </div>
              </div>
              <div className="mt-5">
                <button type="submit" disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-300 disabled:opacity-50 transition">
                  <Plus className="h-4 w-4" />
                  {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Project'}
                </button>
              </div>
            </form>

            <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((item) => (
                <div key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/60">
                  {item.image_url && <img src={item.image_url} alt={item.title} className="aspect-video w-full object-cover" />}
                  <div className="flex flex-1 flex-col p-4">
                    <span className="w-fit rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-400">{item.category}</span>
                    <h3 className="mt-2 font-semibold text-white">{item.title}</h3>
                    <div className="mt-auto flex items-center gap-2 pt-4">
                      <button onClick={() => startEditProject(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 py-1.5 text-xs text-amber-400 hover:border-amber-400">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button onClick={() => handleDeleteProject(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 py-1.5 text-xs text-rose-400 hover:border-rose-500">
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  )
}






