export function formatDisplayError(message) {
  if (!message) return 'Something went wrong. Please try again.'
  if (/failed to fetch|fetch failed|networkerror|network request failed|load failed/i.test(message)) {
    return 'Unable to connect. Check your internet connection and try again.'
  }
  return message
}

export function getOperationError(error, fallback) {
  const message = error?.message || ''
  const formatted = formatDisplayError(message)
  return message && formatted !== message ? formatted : fallback
}
