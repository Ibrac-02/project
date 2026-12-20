import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import { deleteArticle, saveArticle } from '../Notes/articles'
import { useArticleLibrary } from '../Notes/useArticleLibrary'
import './Admin.css'
import './ArticleAdmin.css'

export default function ManageNotes() {
  const { status, subjects, topics, articles } = useArticleLibrary(true)
  const [rows, setRows] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [topic, setTopic] = useState('all')
  const [notice, setNotice] = useState(useLocation().state?.notice || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const list = rows || articles
  async function toggle(a) {
    if (!a.published && !a.file_url && !(Array.isArray(a.content) && a.content.some(b => b.text?.trim() || b.url?.trim()))) { setError('Add content before publishing.'); return }
    setBusy(true); setError(''); setNotice('')
    try {
      await saveArticle(a.id, { published:!a.published, updated_at:new Date().toISOString() })
      setRows(list.map(r => r.id === a.id ? { ...r, published:!r.published } : r))
      setNotice(a.published ? 'Article unpublished.' : 'Article published.')
    } catch { setError('The article could not be updated.') }
    finally { setBusy(false) }
  }
  async function remove(a) {
    if (a.file_url) { setError('Original PDF records are preserved. You can unpublish this note.'); return }
    if (!window.confirm('Delete "' + a.title + '"? This cannot be undone.')) return
    setBusy(true); setError(''); setNotice('')
    try {
      await deleteArticle(a.id)
      setRows(list.filter(r => r.id !== a.id))
      setNotice('Article deleted.')
    } catch { setError('The article could not be deleted.') }
    finally { setBusy(false) }
  }
  const filtered = list.filter(a => (filter === 'all' || a.subject_id === filter) && (topic === 'all' || a.topic_id === topic) && a.title.toLowerCase().includes(search.toLowerCase()))
  return <div className="admin-page"><Header/><main className="admin-page__main article-admin">
    <Link className="article-admin-back" to="/admin">← Admin dashboard</Link>
    <div className="article-admin-heading"><div><p>StudyWise administration</p><h1>Manage articles</h1></div>
      <Link className="admin-btn admin-btn--primary" to="/admin/notes/new">+ Write article</Link></div>
    <div className="article-actions"><Link className="admin-btn" to="/admin/notes/subjects">Subjects &amp; topics</Link></div>
    <div className="article-form-row article-form">
      <label>Search<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search titles"/></label>
      <label>Subject<select value={filter} onChange={e => { setFilter(e.target.value); setTopic('all') }}><option value="all">All subjects</option>
        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label>Topic<select value={topic} onChange={e => setTopic(e.target.value)}><option value="all">All topics</option>
        {topics.filter(t => filter === 'all' || t.subject_id === filter).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
    </div>
    {notice && <p className="admin-alert admin-alert--success" role="status">{notice}</p>}
    {(error || status === 'error') && <p className="admin-alert admin-alert--error" role="alert">{error || 'Articles could not be loaded.'}</p>}
    {status === 'loading' && <p>Loading articles…</p>}
    {status === 'ready' && filtered.length === 0 && <p>No matching articles.</p>}
    <div className="article-admin-list">{filtered.map(a => <article key={a.id}>
      <div><strong>{a.title}</strong><p>{subjects.find(s => s.id === a.subject_id)?.name || a.subject_id} · {a.file_url && !a.content?.length ? 'PDF note' : 'Article'}</p></div>
      <span className={'admin-badge ' + (a.published ? 'admin-badge--published' : 'admin-badge--draft')}>{a.published ? 'Published' : 'Draft'}</span>
      <div className="article-actions"><Link className="admin-btn" to={'/admin/notes/' + a.id + '/edit'}>Edit</Link>
        <button className="admin-btn" disabled={busy} onClick={() => toggle(a)}>{a.published ? 'Unpublish' : 'Publish'}</button>
        <button className="admin-btn admin-btn--danger" disabled={busy || Boolean(a.file_url)} onClick={() => remove(a)}>Delete</button></div>
    </article>)}</div>
  </main><Footer/></div>
}
