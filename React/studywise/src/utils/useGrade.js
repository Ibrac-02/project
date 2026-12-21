import { useSyncExternalStore } from 'react'

const key = 'studywise-grade'
function subscribe(callback) {
  window.addEventListener('studywise-grade-change', callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener('studywise-grade-change', callback)
    window.removeEventListener('storage', callback)
  }
}
function snapshot() {
  const grade = localStorage.getItem(key)
  return ['10','11','12'].includes(grade) ? grade : '11'
}
export function useGrade() {
  const grade = useSyncExternalStore(subscribe, snapshot, () => '11')
  function selectGrade(value) {
    localStorage.setItem(key, value)
    window.dispatchEvent(new Event('studywise-grade-change'))
  }
  return [grade, selectGrade]
}
