import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import MobileBottomNav from '../../components/MobileBottomNav/MobileBottomNav'
import ResourcePageHeader from '../../components/ResourcePageHeader'
import { ChevronRightIcon, SubjectIcon } from '../../components/icons/Icons'
import { ArticleContent } from './ArticleContent'
import { useArticleLibrary } from './useArticleLibrary'
import './ArticlePages.css'

const icons = { mathematics:'calc', english:'openbook', isixhosa:'openbook', economics:'trend', accounting:'calc', 'life-orientation':'heart', 'business-studies':'briefcase' }
export default function Notes() {
  const [search, setSearch] = useState('')
  const [params, setParams] = useSearchParams()
  const { subject: subjectId, article: articleId } = useParams()
  const { status, subjects, topics, articles } = useArticleLibrary()
  const matches = search.trim() ? articles.filter(a => [a.title,a.description,a.subject_id, ...(Array.isArray(a.content) ? a.content.map(b => b.text) : [])].join(' ').toLowerCase().includes(search.trim().toLowerCase())) : []
  const subject = subjects.find(s => s.id === subjectId)
  const list = articles.filter(a => a.subject_id === subjectId)
  const topicOptions = topics.filter(t => t.subject_id === subjectId)
  const topicId = topicOptions.some(t => t.id === params.get('topic')) ? params.get('topic') : ''
  const article = list.find(a => a.id === articleId)
  const index = list.findIndex(a => a.id === articleId)
  const articlePath = id => '/notes/' + encodeURIComponent(subjectId) + '/' + id
  return <div className="resource-page">
    <Header/>
    <main className="resource-page__main" id="main-content">
      <ResourcePageHeader kind="notes"/>
      {!articleId && <div className="resource-filters"><label>Search notes
        <input type="search" className="search-page-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search subjects or article titles"/>
      </label></div>}
      {status === 'ready' && !articleId && search.trim() && <section className="article-topic-list">
        <h2>Matching notes</h2>
        {matches.length ? <ul>{matches.map(a => <li key={a.id}><Link to={'/notes/' + encodeURIComponent(a.subject_id) + '/' + a.id}>{a.title}</Link></li>)}</ul> : <p>No matching notes.</p>}
      </section>}
      {status === 'loading' && <p className="resource-message">Loading articles…</p>}
      {status === 'error' && <p className="resource-message" role="alert">Articles could not be loaded. Please try again later.</p>}
      {status === 'ready' && !subjectId && !search.trim() && <section>
        <h2 className="article-section-title">Browse subjects</h2>
        <div className="resource-notes-grid">{subjects.map(s => <Link className="resource-note-subject article-subject-link" to={'/notes/' + encodeURIComponent(s.id)} key={s.id}>
          <span className="resource-subject-icon"><SubjectIcon type={icons[s.id]}/></span>
          <span className="resource-note-subject__text"><strong>{s.name}</strong><small>{articles.filter(a => a.subject_id === s.id).length} articles</small></span>
          <span className="resource-view">View articles <ChevronRightIcon width={16} height={16}/></span>
        </Link>)}</div>
      </section>}
      {status === 'ready' && subjectId && !subject && <p className="resource-message">Subject not found. <Link to="/notes">Browse subjects</Link></p>}
      {status === 'ready' && subject && <>
        <nav className="article-breadcrumb"><Link to="/notes">Subjects</Link> / <Link to={'/notes/' + encodeURIComponent(subject.id)}>{subject.name}</Link>{article && ' / ' + article.title}</nav>
        {!articleId && <section className="article-topic-list">
          <h2>{subject.name} topics</h2>
          {topicOptions.length > 0 && <div className="resource-filters">
            <label>Filter by topic<select value={topicId} onChange={e => setParams(e.target.value ? { topic:e.target.value } : {})}>
              <option value="">All topics</option>{topicOptions.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select></label>
          </div>}
          {list.length === 0 && <p>No published articles yet.</p>}
          {[...topicOptions, { id:null, name:'Other articles' }].filter(t => !topicId || t.id === topicId).map(t => {
            const items = list.filter(a => a.topic_id === t.id || (t.id === null && !topics.some(x => x.id === a.topic_id)))
            return items.length > 0 && <div key={t.id || 'other'}><h3>{t.name}</h3><ul>{items.map(a => <li key={a.id}><Link to={articlePath(a.id)}>{a.title} <ChevronRightIcon width={16} height={16}/></Link></li>)}</ul></div>
          })}
        </section>}
        {articleId && !article && <p className="resource-message">Article not found.</p>}
        {article && <div className="reading-layout">
          <aside className="reading-sidebar"><details open><summary>Topics in {subject.name}</summary>
            <ul>{list.map(a => <li key={a.id}><Link aria-current={a.id === article.id ? 'page' : undefined} to={articlePath(a.id)}>{a.title}</Link></li>)}</ul>
          </details></aside>
          <article className="reading-article">
            <p className="article-kicker">{subject.name}{article.topic_id && topics.find(t => t.id === article.topic_id) ? ' · ' + topics.find(t => t.id === article.topic_id).name : ''}</p>
            <h1>{article.title}</h1>
            {article.description && <p className="article-summary">{article.description}</p>}
            {Array.isArray(article.content) && <ArticleContent blocks={article.content}/>}
            {article.file_url && <p><a href={article.file_url} target="_blank" rel="noreferrer">Open original PDF</a></p>}
            <nav className="article-pagination" aria-label="Article navigation">
              {index > 0 ? <Link to={articlePath(list[index-1].id)}>← Previous topic</Link> : <span/>}
              {index < list.length-1 && <Link to={articlePath(list[index+1].id)}>Next topic →</Link>}
            </nav>
          </article>
        </div>}
      </>}
    </main>
    <Footer/><MobileBottomNav/>
  </div>
}
