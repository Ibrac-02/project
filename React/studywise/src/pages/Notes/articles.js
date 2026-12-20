import { supabase } from '../../lib/supabase'

// Read every page so subject and article counts remain accurate beyond the API row limit.
async function readPages(makeQuery) {
  const rows = []
  const size = 500
  for (let start = 0; ; start += size) {
    const { data, error } = await makeQuery().range(start, start + size - 1)
    if (error) throw error
    const page = data ?? []
    rows.push(...page)
    if (page.length < size) return rows
  }
}

export function loadSubjects() {
  return readPages(() => supabase.from('subjects').select('id,name,sort_order')
    .order('sort_order').order('name').order('id'))
}

export function loadTopics() {
  return readPages(() => supabase.from('topics').select('id,subject_id,name,sort_order')
    .order('sort_order').order('name').order('id'))
}

export function loadArticles(publishedOnly = true) {
  return readPages(() => {
    let query = supabase.from('notes')
      .select('id,subject_id,topic_id,title,description,file_url,content,sort_order,published,created_at,updated_at')
      .order('sort_order').order('created_at').order('id')
    if (publishedOnly) query = query.eq('published', true)
    return query
  })
}

export async function saveArticle(id, article) {
  const query = id ? supabase.from('notes').update(article).eq('id', id) : supabase.from('notes').insert(article)
  const { data, error } = await query.select('id').single()
  if (error) throw error
  return data.id
}

export async function deleteArticle(id) {
  // Keep records that reference original uploaded PDFs intact.
  const { data, error } = await supabase.from('notes').delete()
    .eq('id', id).is('file_url', null).select('id').maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Article was not deleted.')
}
