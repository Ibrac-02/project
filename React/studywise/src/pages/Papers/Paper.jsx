import { useSearchParams } from 'react-router-dom'
import { getOperationError } from '../../utils/displayErrors'
import { useEffect, useMemo, useState } from 'react'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import MobileBottomNav from '../../components/MobileBottomNav/MobileBottomNav'
import ResourcePageHeader from '../../components/ResourcePageHeader'
import { ChevronDownIcon, DocumentIcon, SearchIcon, SubjectIcon } from '../../components/icons/Icons'
import { SUBJECTS } from '../../data/dashboardData'
import { fetchPastPapers } from './fetchPastPapers'
import { PAPER_YEARS } from './subjectMeta'
import './Paper.css'

const paperIcons = { mathematics: 'calc', accounting: 'calc', economics: 'trend', 'life-orientation': 'heart', english: 'openbook', isixhosa: 'openbook', 'business-studies': 'briefcase' }

export default function Paper() {
  const [params] = useSearchParams()
  const initialQuery = params.get('q') || ''
  const [search, setSearch] = useState(initialQuery)
  const [papers, setPapers] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [year, setYear] = useState('all')
  const [term, setTerm] = useState('all')
  const [filters, setFilters] = useState({ year: 'all', term: 'all', search: initialQuery })
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchPastPapers().then(rows => {
      if (!cancelled) { setPapers(rows); setStatus('ready') }
    }).catch(err => {
      if (!cancelled) { setError(getOperationError(err, 'Past papers could not be loaded. Please try again.')); setStatus('error') }
    })
    return () => { cancelled = true }
  }, [])

  const groups = useMemo(() => {
    const matching = papers.filter(p => (!filters.search || [p.title,p.subjectId,SUBJECTS.find(s => s.id === p.subjectId)?.name,p.year,p.term,p.paperNumber].join(' ').toLowerCase().includes(filters.search.toLowerCase())) && (filters.year === 'all' || p.year === Number(filters.year)) && (filters.term === 'all' || p.term === filters.term))
    const order = ['economics', 'accounting', 'life-orientation', 'business-studies', 'isixhosa', 'english', 'mathematics']
    return order.map(id => SUBJECTS.find(subject => subject.id === id)).map(subject => ({ ...subject, papers: matching.filter(p => p.subjectId === subject.id) }))
  }, [papers, filters])

  return (
    <div className="resource-page">
      <Header />
      <main className="resource-page__main" id="main-content">
        <ResourcePageHeader kind="papers" />
        <form className="resource-filters" onSubmit={event => { event.preventDefault(); setFilters({ year, term, search:search.trim() }); setExpanded(null) }}>
          <label>Year
            <select value={year} onChange={event => setYear(event.target.value)}>
              <option value="all">All Years</option>
              {PAPER_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
          <label>Term
            <select value={term} onChange={event => setTerm(event.target.value)}>
              <option value="all">All Terms</option>
              {['Term 1', 'Term 2', 'Term 3'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label>Search papers<input className="search-page-input" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Subject or paper"/></label>
          <button className="resource-search" type="submit"><SearchIcon width={19} height={19} /> Search</button>
        </form>
        {status === 'loading' && <p className="resource-message">Loading past papers…</p>}
        {status === 'error' && <p className="resource-message" role="alert">{error}</p>}
        {status === 'ready' && filters.search && !groups.some(g => g.papers.length) && <p className="resource-message">No papers match your search.</p>}
        {status === 'ready' && <div className="resource-paper-groups">
          {groups.filter(subject => !filters.search || subject.papers.length > 0).map(subject => <section className="resource-paper-group" key={subject.id}>
            <button type="button" className="resource-group-toggle" aria-expanded={expanded === subject.id}
              onClick={() => setExpanded(expanded === subject.id ? null : subject.id)}>
              <span className="resource-subject-icon"><SubjectIcon type={paperIcons[subject.id]} width={27} height={27}/></span>
              <span className="resource-group-label"><strong>{subject.name}</strong><small>Past papers for {subject.name}</small></span>
              <span className="resource-count">{subject.papers.length} {subject.papers.length === 1 ? 'Paper' : 'Papers'}</span>
              <ChevronDownIcon className={expanded === subject.id ? 'resource-chevron is-open' : 'resource-chevron'} width={20} height={20}/>
            </button>
            {expanded === subject.id && <div className="resource-items">
              {subject.papers.length === 0 && <p>No papers for these filters yet.</p>}
              {subject.papers.map(p => <article className="resource-item" key={p.id}>
                <strong>{[p.year, p.term, p.paperNumber].filter(Boolean).join(' · ') || p.title}</strong>
                <div className="resource-item__actions">
                  {p.paperUrl && <a href={p.paperUrl} target="_blank" rel="noreferrer"><DocumentIcon width={16} height={16}/> Question Paper</a>}
                  {!p.paperUrl && <small>Files unavailable</small>}
                </div>
              </article>)}
            </div>}
          </section>)}
        </div>}
        <p className="resource-tip">ⓘ <span>Download past papers to practice and improve your results.</span></p>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  )
}


