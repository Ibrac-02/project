import { useEffect, useState } from 'react'
import { loadArticles, loadSubjects, loadTopics } from './articles'

export function useArticleLibrary(admin = false) {
  const [state, setState] = useState({ status:'loading', subjects:[], topics:[], articles:[] })
  useEffect(() => {
    let cancelled = false
    Promise.all([loadSubjects(), loadTopics(), loadArticles(!admin)])
      .then(([subjects, topics, articles]) => {
        if (!cancelled) setState({ status:'ready', subjects, topics, articles })
      })
      .catch(() => {
        if (!cancelled) setState(s => ({ ...s, status:'error' }))
      })
    return () => { cancelled = true }
  }, [admin])
  return state
}
