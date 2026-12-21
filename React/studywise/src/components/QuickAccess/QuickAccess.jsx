import { useState } from 'react'
import StudyTips from '../StudyTips/StudyTips'
import { useNavigate, useLocation } from 'react-router-dom'
import { BoltIcon, DocumentIcon, LightbulbIcon, NotesIcon } from '../icons/Icons'
import { RESOURCE_CARDS } from '../../data/dashboardData'
import './QuickAccess.css'

function resourceIconId(cardId) {
  switch (cardId) {
    case 'past-papers':
      return DocumentIcon
    case 'notes':
      return NotesIcon
    case 'all-subjects':
      return NotesIcon
    case 'study-tips':
      return LightbulbIcon
    default:
      return DocumentIcon
  }
}

export default function QuickAccess() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [showTips, setShowTips] = useState(false)

  function handleCardClick(cardId) {
    if (cardId === 'past-papers') {
      navigate('/past-papers')
    } else if (cardId === 'notes') {
      navigate('/notes')
    } else if (cardId === 'all-subjects') {
      if (pathname === '/') document.getElementById('subjects-heading')?.scrollIntoView({ behavior:'smooth' })
    } else if (cardId === 'study-tips') {
      setShowTips(value => !value)
    }
  }

  return (
    <section className="quick-access" aria-labelledby="quick-access-heading">
      <div className="quick-access__header">
        <h2 id="quick-access-heading" className="section-heading">
          <BoltIcon width={20} height={20} />
          Quick Access
        </h2>
      </div>
      <div className="quick-access__grid">
        {[...RESOURCE_CARDS, { id:'all-subjects', title:'All Subjects', description:'Browse subjects', accent:'#1d4ed8', bgTint:'#eff6ff' }].map((card) => (
          <button
            key={card.id}
            type="button"
            className="quick-access__card"
            style={{
              '--card-accent': card.accent,
              '--card-bg': card.bgTint,
            }}
            aria-expanded={card.id === 'study-tips' ? showTips : undefined}
            onClick={() => handleCardClick(card.id)}
          >
            <span className="quick-access__icon" aria-hidden="true">
              {(() => {
                const Icon = resourceIconId(card.id)
                return <Icon width={28} height={28} />
              })()}
            </span>
            <span className="quick-access__text">
              <span className="quick-access__title">{card.title}</span>
              <span className="quick-access__desc">{card.description}</span>
            </span>
          </button>
        ))}
      </div>
      {showTips && <div className="quick-access__tips"><StudyTips /></div>}
    </section>
  )
}
