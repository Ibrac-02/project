import { articleSaveError } from '../../utils/articleSaveError'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import { ArticleContent } from '../Notes/ArticleContent'
import { saveArticle } from '../Notes/articles'
import { useArticleLibrary } from '../Notes/useArticleLibrary'
import ArticleEditor from './ArticleEditor'
import './Admin.css'
import './ArticleAdmin.css'

const empty = { subject_id:'', topic_id:'', title:'', description:'', content:[{ type:'paragraph', text:'' }], sort_order:0, published:false }

export default function UploadNote() {
  const { id } = useParams()
  const { status, subjects, topics, articles } = useArticleLibrary(true)
  const current = articles.find(a => a.id === id)
  if (status !== 'ready' || (id && !current)) {
    return <div className="admin-page"><Header/><main className="admin-page__main">
      <p role={status === 'error' ? 'alert' : undefined}>{status === 'loading' ? 'Loading editor…' : status === 'error' ? 'The article library could not be loaded.' : 'Article not found.'}</p>
    </main><Footer/></div>
  }
  return <EditorForm key={id || 'new'} id={id} current={current} subjects={subjects} topics={topics}/>
}

function EditorForm({ id, current, subjects, topics }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(() => current ? { ...empty, ...current, description:current.description || '', content: Array.isArray(current.content) ? current.content : [] } : empty)
  const [preview, setPreview] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  function change(patch) { setForm(s => ({ ...s, ...patch })) }

  async function save(published) {
    setMessage('')
    if (!form.subject_id || !form.title.trim()) { setMessage('Choose a subject and enter a title.'); return }
    if (published && !form.content.some(b => b.text?.trim() || b.url?.trim()) && !form.file_url) {
      setMessage('Add article content before publishing.'); return
    }
    if (!subjects.some(s => s.id === form.subject_id)) {
      setMessage('Select an available subject before saving.'); return
    }
    if (form.topic_id && !topics.some(t => t.id === form.topic_id && t.subject_id === form.subject_id)) {
      setMessage('Select a topic belonging to the chosen subject, or choose No topic.'); return
    }
    const order = Number(form.sort_order)
    if (!Number.isInteger(order) || order < -2147483648 || order > 2147483647) {
      setMessage('Reading order must be a whole number within the supported range.'); return
    }
    setBusy(true)
    try {
      const article = {
        subject_id:form.subject_id, title:form.title.trim(),
        description:form.description.trim(), content:form.content, sort_order:order,
        published, updated_at:new Date().toISOString(),
      }
      // Omit an unselected topic on insert so the database can use its default.
      // On edit, clear the previous topic when No topic is selected.
      if (form.topic_id) article.topic_id = form.topic_id
      else if (id) article.topic_id = null
      const savedId = await saveArticle(id, article)
      navigate('/admin/notes', { state:{ notice:published ? 'Article published.' : 'Draft saved.', savedId } })
    } catch (error) { setMessage(articleSaveError(error)) }
    finally { setBusy(false) }
  }

  return <div className="admin-page"><Header/>
    <main className="admin-page__main article-admin" id="main-content">
      <Link className="article-admin-back" to="/admin/notes">← Manage articles</Link>
      <div className="article-admin-heading"><div><p>StudyWise administration</p><h1>{id ? 'Edit article' : 'Write an article'}</h1></div>
        <button type="button" className="admin-btn" onClick={() => setPreview(!preview)}>{preview ? 'Continue editing' : 'Preview'}</button>
      </div>
      {<>
        {preview ? <article className="reading-article"><h1>{form.title || 'Untitled article'}</h1>
          <p className="article-summary">{form.description}</p><ArticleContent blocks={form.content}/></article> :
          <div className="article-form">
            <label>Article title<input value={form.title} onChange={e => change({ title:e.target.value })} placeholder="Enter article title"/></label>
            <div className="article-form-row">
              <label>Subject<select value={form.subject_id} onChange={e => change({ subject_id:e.target.value, topic_id:'' })}>
                <option value="">Choose subject</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              <label>Topic<select value={form.topic_id || ''} onChange={e => change({ topic_id:e.target.value })}>
                <option value="">No topic</option>{topics.filter(t => t.subject_id === form.subject_id).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
              <label>Reading order<input type="number" step="1" value={form.sort_order} onChange={e => change({ sort_order:e.target.value })}/></label>
            </div>
            <Link to="/admin/notes/subjects">Organize subjects and topics</Link>
            <label>Summary<textarea rows={3} value={form.description} onChange={e => change({ description:e.target.value })}/></label>
            <h2>Article content</h2><ArticleEditor blocks={form.content} onChange={content => change({ content })}/>
          </div>}
        {message && <p className="admin-alert admin-alert--error" role="alert">{message}</p>}
        <div className="article-actions">
          <button className="admin-btn" disabled={busy} onClick={() => save(false)}>Save draft</button>
          <button className="admin-btn admin-btn--primary" disabled={busy} onClick={() => save(true)}>{busy ? 'Saving…' : 'Publish'}</button>
        </div>
      </>}
    </main><Footer/>
  </div>
}
