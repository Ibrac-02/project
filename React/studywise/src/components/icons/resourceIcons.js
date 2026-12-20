import {
  DocumentIcon,
  HeartIcon,
  LightbulbIcon,
  NotesIcon,
} from './Icons'

export function resourceIconId(id) {
  switch (id) {
    case 'past-papers':
      return DocumentIcon
    case 'notes':
      return NotesIcon
    case 'study-tips':
      return LightbulbIcon
    case 'motivation':
      return HeartIcon
    default:
      return DocumentIcon
  }
}
