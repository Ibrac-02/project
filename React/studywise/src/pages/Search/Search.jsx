import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import MobileBottomNav from '../../components/MobileBottomNav/MobileBottomNav'
import { useArticleLibrary } from '../Notes/useArticleLibrary'
import { fetchPastPapers } from '../Papers/fetchPastPapers'
import { SUBJECTS } from '../../data/dashboardData'
import '../Notes/ArticlePages.css'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const query = (params.get('q') || '').trim()
  const { status, subjects, topics, articles } = useArticleLibrary()
  const [papers, setPapers] = useState([])
  const [paperStatus, setPaperStatus] = useState('loading')
  useEffect(() => {
    let cancelled = false
    fetchPastPapers().then(rows => {
      if (!cancelled) { setPapers(rows); setPaperStatus('ready') }
    }).catch(() => { if (!cancelled) setPaperStatus('error') })
    return () => { cancelled = true }
  }, [])
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  const matches = values => tokens.every(t => values.filter(Boolean).join(' ').toLowerCase().includes(t))
  const subjectName = id => subjects.find(s => s.id === id)?.name || SUBJECTS.find(s => s.id === id)?.name || id
  const notes = tokens.length ? articles.filter(a => matches([a.title,a.description,subjectName(a.subject_id),topics.find(t => t.id === a.topic_id)?.name,
    ...(Array.isArray(a.content) ? a.content.map(b => b.text) : [])])) : []
  const results = tokens.length ? papers.filter(p => matches([p.title,subjectName(p.subjectId),p.year,p.term,p.paperNumber])) : []
  const matchingSubjects = tokens.length ? subjects.filter(s => matches([s.name])) : []
  function submit(e) {
    e.preventDefault()
    const value = new FormData(e.currentTarget).get('q').trim()
    setParams(value ? { q:value } : {})
  }
  return <div className="resource-page"><Header/><main className="resource-page__main">
    <div className="article-topic-list">
      <h1>Search StudyWise</h1>
      <form className="resource-filters" onSubmit={submit} key={query}>
        <label>Search resources<input className="search-page-input" name="q" defaultValue={query} placeholder="Subject, topic or paper"/></label>
        <button className="resource-search">Search</button>
      </form>
      {!query && <p>Enter a subject, topic or paper to search.</p>}
      {query && <>
        <h2>Results for “{query}”</h2>
        {status === 'loading' || paperStatus === 'loading' ? <p>Loading results…</p> : null}
        {status === 'error' && <p role="alert">Notes could not be loaded.</p>}
        {paperStatus === 'error' && <p role="alert">Past papers could not be loaded.</p>}
        {matchingSubjects.length > 0 && <><h3>Subjects</h3><ul>{matchingSubjects.map(s => <li key={s.id}><Link to={'/notes/' + encodeURIComponent(s.id)}>{s.name}</Link></li>)}</ul></>}
        {notes.length > 0 && <><h3>Notes</h3><ul>{notes.map(a => <li key={a.id}><Link to={'/notes/' + encodeURIComponent(a.subject_id) + '/' + a.id}>{a.title} · {subjectName(a.subject_id)}</Link></li>)}</ul></>}
        {results.length > 0 && <><h3>Past papers</h3><ul>{results.map(p => <li key={p.id}>
          <Link to={'/past-papers?q=' + encodeURIComponent(p.title || subjectName(p.subjectId))}>{p.title || subjectName(p.subjectId)} · {p.year}</Link>
        </li>)}</ul></>}
        {status === 'ready' && paperStatus === 'ready' && !notes.length && !results.length && !matchingSubjects.length && <p>No matching resources found.</p>}
      </>}
    </div>
  </main><Footer/><MobileBottomNav/></div>
}
