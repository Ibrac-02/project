import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import { supabase } from '../../lib/supabase'
import { useArticleLibrary } from '../Notes/useArticleLibrary'
import './Admin.css'
import './ArticleAdmin.css'

export default function ManageSubjects() {
  const { status, subjects, topics } = useArticleLibrary(true)
  const [changes, setChanges] = useState({ subjects:[], topics:[] })
  const [subjectForm, setSubjectForm] = useState({ id:'', name:'', sort_order:0 })
  const [topicForm, setTopicForm] = useState({ id:'', subject_id:'', name:'', sort_order:0 })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  function merge(original, updates) {
    const map = new Map(original.map(item => [item.id,item]))
    updates.forEach(item => map.set(item.id,item))
    return [...map.values()].sort((a,b) => a.sort_order-b.sort_order || a.name.localeCompare(b.name))
  }
  const allSubjects = merge(subjects,changes.subjects)
  const allTopics = merge(topics,changes.topics)
  async function save(kind, form) {
    setMessage('')
    if (!form.name.trim()) { setMessage('Enter a name.'); return }
    if (kind === 'topics' && !form.subject_id) { setMessage('Choose a subject.'); return }
    const id = form.id || (kind === 'subjects' ? form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') : crypto.randomUUID())
    if (!id) { setMessage('Enter a subject name using letters or numbers.'); return }
    if (!form.id && kind === 'subjects' && allSubjects.some(s => s.id === id)) { setMessage('A subject with this name already exists.'); return }
    const row = { ...form, id, name:form.name.trim(), sort_order:Number(form.sort_order) || 0 }
    setBusy(true)
    try {
      const query = form.id ? supabase.from(kind).update(row).eq('id',id) : supabase.from(kind).insert(row)
      const { error } = await query
      if (error) throw error
      setChanges(old => ({ ...old, [kind]:[...old[kind].filter(x => x.id !== id),row] }))
      if (kind === 'subjects') setSubjectForm({ id:'', name:'', sort_order:0 })
      else setTopicForm({ id:'', subject_id:'', name:'', sort_order:0 })
      setMessage('Saved successfully.')
    } catch { setMessage('Could not save changes. Please try again.') }
    finally { setBusy(false) }
  }
  return <div className="admin-page"><Header/><main className="admin-page__main article-admin">
    <Link className="article-admin-back" to="/admin/notes">← Manage articles</Link>
    <div className="article-admin-heading"><div><p>StudyWise administration</p><h1>Subjects &amp; topics</h1></div></div>
    {message && <p role="status" className="admin-alert">{message}</p>}
    {status === 'error' && <p role="alert">Could not load subjects and topics.</p>}
    {status === 'loading' && <p>Loading…</p>}
    {status === 'ready' && <div className="organizer-grid">
      <section className="article-form"><h2>{subjectForm.id ? 'Edit subject' : 'Add subject'}</h2>
        <label>Name<input value={subjectForm.name} onChange={e => setSubjectForm({ ...subjectForm,name:e.target.value })}/></label>
        <label>Order<input type="number" value={subjectForm.sort_order} onChange={e => setSubjectForm({ ...subjectForm,sort_order:e.target.value })}/></label>
        <button className="admin-btn admin-btn--primary" disabled={busy} onClick={() => save('subjects',subjectForm)}>Save subject</button>
        {subjectForm.id && <button className="admin-btn" onClick={() => setSubjectForm({ id:'',name:'',sort_order:0 })}>Cancel</button>}
        <ul>{allSubjects.map(s => <li key={s.id}>{s.name} <button className="admin-btn" onClick={() => setSubjectForm(s)}>Edit</button></li>)}</ul>
      </section>
      <section className="article-form"><h2>{topicForm.id ? 'Edit topic' : 'Add topic'}</h2>
        <label>Subject<select disabled={Boolean(topicForm.id)} value={topicForm.subject_id} onChange={e => setTopicForm({ ...topicForm,subject_id:e.target.value })}>
          <option value="">Choose subject</option>{allSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>Name<input value={topicForm.name} onChange={e => setTopicForm({ ...topicForm,name:e.target.value })}/></label>
        <label>Order<input type="number" value={topicForm.sort_order} onChange={e => setTopicForm({ ...topicForm,sort_order:e.target.value })}/></label>
        <button className="admin-btn admin-btn--primary" disabled={busy} onClick={() => save('topics',topicForm)}>Save topic</button>
        {topicForm.id && <button className="admin-btn" onClick={() => setTopicForm({ id:'',subject_id:'',name:'',sort_order:0 })}>Cancel</button>}
        <ul>{allTopics.map(t => <li key={t.id}>{allSubjects.find(s => s.id === t.subject_id)?.name} · {t.name} <button className="admin-btn" onClick={() => setTopicForm(t)}>Edit</button></li>)}</ul>
      </section>
    </div>}
  </main><Footer/></div>
}
