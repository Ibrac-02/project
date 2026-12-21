import { useGrade } from '../../utils/useGrade'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GraduationCapIcon, SearchIcon } from '../icons/Icons'
import './Header.css'

const SEARCH_PLACEHOLDER = 'Search subjects, topics, past papers, notes...'

export default function Header() {
  const navigate = useNavigate()
  const [grade, selectGrade] = useGrade()
  const [query, setQuery] = useState('')
  function search(event) {
    event.preventDefault()
    if (query.trim()) navigate('/search?q=' + encodeURIComponent(query.trim()))
  }
  function searchForm(mobile) {
    const id = mobile ? 'mobile-search' : 'header-search'
    return <form className={'site-header__search site-header__search--' + (mobile ? 'mobile' : 'desktop')} onSubmit={search} role="search">
      <label className="visually-hidden" htmlFor={id}>Search resources</label>
      <button type="submit" className="site-header__search-submit" aria-label="Search resources"><SearchIcon width={20} height={20}/></button>
      <input id={id} type="search" placeholder={SEARCH_PLACEHOLDER} className="site-header__search-input"
        autoComplete="off" value={query} onChange={e => setQuery(e.target.value)}/>
    </form>
  }
  return <header className="site-header">
    <div className="site-header__inner">
      <Link className="site-header__brand" to="/" aria-label="StudyWise home">
        <span className="site-header__logo" aria-hidden="true"><GraduationCapIcon width={32} height={32}/></span>
        <div className="site-header__titles"><span className="site-header__name">StudyWise</span></div>
      </Link>
      {searchForm(false)}
      <div className="site-header__actions">
        <label className="site-header__grade">
          <GraduationCapIcon width={20} height={20}/>
          <select aria-label="Select grade" value={grade} onChange={e => selectGrade(e.target.value)}>
            {['10','11','12'].map(g => <option key={g} value={g}>Grade {g}</option>)}
          </select>
        </label>

      </div>
    </div>
    {searchForm(true)}
  </header>
}
