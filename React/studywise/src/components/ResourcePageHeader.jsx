import { useNavigate } from 'react-router-dom'
import { ChevronRightIcon, DocumentIcon, NotesIcon } from './icons/Icons'
import './ResourcePageHeader.css'

export default function ResourcePageHeader({ kind }) {
  const navigate = useNavigate()
  const papers = kind === 'papers'
  const Icon = papers ? DocumentIcon : NotesIcon
  return (
    <div className="resource-heading">
      <button className="resource-heading__back" type="button" onClick={() => navigate('/')}>
        <ChevronRightIcon width={18} height={18} /> Back to Home
      </button>
      <div className="resource-heading__content">
        <span className="resource-heading__icon"><Icon width={30} height={30} /></span>
        <div className="resource-heading__text">
          <h1>{papers ? 'Past Papers' : 'Notes'}</h1>
          <p>{papers ? 'Browse and download past papers organised by subject.' : 'Access well-organised notes for each subject and topic.'}</p>
        </div>
        <svg className="resource-heading__art" viewBox="0 0 180 100" aria-hidden="true">
          <path d="M10 87 35 52 52 68 87 23 119 58 144 36 176 87Z" fill="#b9d7fa" opacity=".65"/>
          {papers ? <>
            <path d="m30 72 85-13 41 12-84 17Z" fill="#1562cf"/>
            <path d="m34 74 40 12 77-15v9L74 96 34 83Z" fill="#fff1cc" stroke="#e5a333" strokeWidth="2"/>
            <path d="m39 60 77-14 38 12-77 16Z" fill="#1684df"/>
            <path d="m42 62 36 11 72-15v9L78 83 42 72Z" fill="#e9f5ff" stroke="#2479d2" strokeWidth="2"/>
            <path d="m43 34 51-17 55 15-51 18Z" fill="#0962d2"/>
            <path d="M62 40v13l35 10 34-15V37L98 50Z" fill="#004aa9"/>
            <path d="m147 33 1 23" stroke="#f1a827" strokeWidth="3"/>
          </> : <>
            <path d="m22 34 52-10 17 10 18-12 51 4-13 54-51 9-17-8-56 8Z" fill="#1670d7"/>
            <path d="m27 30 45-9 18 11-11 44-52 8Zm63 2 20-14 47 5-15 52-47 9-16-8Z" fill="#f9fcff" stroke="#75aaf0" strokeWidth="2"/>
            <path d="m36 40 33-7m-35 15 33-7m-35 15 33-7m-35 15 32-7m42-27 34 1m-36 7 34 1m-36 7 34 1m-36 7 34 1" stroke="#a6c8ed" strokeWidth="2"/>
            <path d="m145 68 16-47 7 3-16 47-7 7Z" fill="#0064db"/>
          </>}
        </svg>
      </div>
    </div>
  )
}

