import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, LogOut, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { supabase, type Project } from '../lib/supabase'

const CATEGORIES = ['Web', 'Mobile', 'Sertifikat', 'SysAdmin']
const BUCKET = 'portfolio-images'

export default function Admin() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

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
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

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
    if (sessionEmail) fetchProjects()
  }, [sessionEmail])

  async function fetchProjects() {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setProjects(data)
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

  function resetForm() {
    setEditingId(null)
    setTitle('')
    setCategory('Web')
    setDescription('')
    setTechStack('')
    setDemoUrl('')
    setRepoUrl('')
    setCurrentImageUrl(null)
    setImageFile(null)
  }

  function startEdit(item: Project) {
    setEditingId(item.id)
    setTitle(item.title)
    setCategory(item.category)
    setDescription(item.description ?? '')
    setTechStack(item.tech_stack ?? '')
    setDemoUrl(item.demo_url ?? '')
    setRepoUrl(item.repo_url ?? '')
    setCurrentImageUrl(item.image_url)
    setImageFile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function extractStoragePath(url: string) {
    const marker = `/storage/v1/object/public/${BUCKET}/`
    const idx = url.indexOf(marker)
    return idx !== -1 ? url.slice(idx + marker.length) : null
  }

  async function uploadImage(file: File) {
    const ext = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from(BUCKET).upload(fileName, file)
    if (error) throw error
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName)
    return data.publicUrl
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setStatusMsg('')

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
        title: title.trim(),
        category,
        description: description.trim() || null,
        tech_stack: techStack.trim() || null,
        demo_url: demoUrl.trim() || null,
        repo_url: repoUrl.trim() || null,
        image_url: imageUrl,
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

      resetForm()
      await fetchProjects()
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item: Project) {
    const confirmed = window.confirm(`Hapus project "${item.title}"?`)
    if (!confirmed) return

    if (item.image_url) {
      const path = extractStoragePath(item.image_url)
      if (path) await supabase.storage.from(BUCKET).remove([path])
    }

    const { error } = await supabase.from('projects').delete().eq('id', item.id)
    if (!error) {
      setStatusMsg('Project berhasil dihapus.')
      fetchProjects()
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Memuat...
      </div>
    )
  }

  if (!sessionEmail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-400">
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Portofolio
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-white">Login Admin</h1>
          <p className="mt-1 text-sm text-slate-400">Masuk untuk mengelola data portofolio.</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-500"
              />
            </div>
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-sky-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition"
            >
              Masuk
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-sky-400">
              <ArrowLeft className="h-4 w-4" />
              Portofolio
            </Link>
            <span className="text-slate-700">/</span>
            <h1 className="text-sm font-semibold text-white">Dashboard Admin</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 sm:inline">{sessionEmail}</span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-rose-500 hover:text-rose-400 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              {editingId ? 'Edit Project' : 'Tambah Project Baru'}
            </h2>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-xs text-slate-400 hover:text-white">
                Batal Edit
              </button>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300">Judul Project</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: nawarin-app"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-sky-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300">Deskripsi</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Tech Stack</label>
              <input
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="React, Vite, Supabase"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Upload Gambar</label>
              <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-400 hover:border-sky-500">
                <Upload className="h-4 w-4 text-sky-400" />
                <span className="truncate">{imageFile ? imageFile.name : 'Pilih file gambar...'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">URL Demo (Opsional)</label>
              <input
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">URL Repo GitHub (Opsional)</label>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50 transition"
            >
              <Plus className="h-4 w-4" />
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Project'}
            </button>
            {statusMsg && <p className="text-xs text-sky-400">{statusMsg}</p>}
          </div>
        </form>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-white">Daftar Project ({projects.length})</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((item) => (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60"
              >
                {item.image_url && (
                  <img src={item.image_url} alt={item.title} className="aspect-video w-full object-cover" />
                )}
                <div className="flex flex-1 flex-col p-4">
                  <span className="w-fit rounded-full bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-400">
                    {item.category}
                  </span>
                  <h3 className="mt-2 font-semibold text-white">{item.title}</h3>
                  <div className="mt-auto flex items-center gap-2 pt-4">
                    <button
                      onClick={() => startEdit(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 py-1.5 text-xs text-slate-200 hover:border-sky-400"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 py-1.5 text-xs text-rose-400 hover:border-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
