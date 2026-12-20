const fieldLabels = {
  id:'Article ID', subject_id:'Subject', topic_id:'Topic', title:'Title',
  content:'Article content', published:'Publication status', description:'Summary',
  file_url:'PDF attachment', sort_order:'Reading order',
  created_at:'Creation timestamp', updated_at:'Update timestamp',
}

export function articleSaveError(error) {
  const message = typeof error?.message === 'string' ? error.message : ''
  const code = typeof error?.code === 'string' && /^[A-Z0-9]{5,12}$/.test(error.code) ? error.code : ''
  if (/failed to fetch|fetch failed|networkerror|network request failed|load failed/i.test(message)) {
    return 'Connection failed. Your edits are still here. Check your connection and retry.'
  }
  if (code === '23502') {
    const column = message.match(/null value in column "([a-z_]+)"/i)?.[1]
    const field = column && fieldLabels[column]
    return (field ? field + ' is required by the database.' : 'A required article field is missing.') +
      ' Your edits are still here. Reference: 23502.'
  }
  const messages = {
    '23503': 'The selected subject or topic could not be found. Refresh the editor and select it again.',
    '23505': 'An article with the same unique value already exists.',
    '22P02': 'An article field has an invalid value.',
    '22003': 'The reading order is outside the supported range.',
    'PGRST204': 'The database could not find a requested article column.',
    'PGRST116': 'The database did not return the saved article.',
    '42703': 'The database could not find a requested article column.',
  }
  const explanation = messages[code] || 'The article could not be saved.'
  return explanation + ' Your edits are still here.' + (code ? ' Reference: ' + code + '.' : ' Please try again.')
}
