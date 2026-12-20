import { supabase } from '../../lib/supabase'

export async function loadSubjects() {
  const { data, error } = await supabase.from('subjects').select('*').order('sort_order').order('name')
  if (error) throw error
  return data ?? []
}

export async function loadTopics() {
  const { data, error } = await supabase.from('topics').select('*').order('sort_order').order('name')
  if (error) throw error
  return data ?? []
}

export async function loadArticles(publishedOnly = true) {
  let query = supabase.from('notes').select('id,subject_id,topic_id,title,description,file_url,content,sort_order,published,created_at,updated_at')
    .order('sort_order').order('created_at')
  if (publishedOnly) query = query.eq('published', true)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function saveArticle(id, article) {
  const query = id ? supabase.from('notes').update(article).eq('id', id) : supabase.from('notes').insert(article)
  const { data, error } = await query.select('id').single()
  if (error) throw error
  return data.id
}

export async function saveSubject(subject) {
  const { error } = await supabase.from('subjects').insert(subject)
  if (error) throw error
}

export async function saveTopic(topic) {
  const { error } = await supabase.from('topics').insert(topic)
  if (error) throw error
}
