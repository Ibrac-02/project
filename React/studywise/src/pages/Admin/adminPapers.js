import { supabase } from '../../lib/supabase'

export const PAPERS_BUCKET = 'studywise-papers'

export async function fetchAllPapers() {
  const { data, error } = await supabase.from('past_papers')
    .select('id,subject_id,year,title,term,paper_number,paper_url,created_at').order('created_at', { ascending:false })
  if (error) throw error
  return (data ?? []).map(r => ({ id:r.id, subjectId:r.subject_id, year:Number(r.year), title:r.title,
    term:r.term || '', paperNumber:r.paper_number || '', paperUrl:r.paper_url || null, createdAt:r.created_at }))
}
export function buildPaperTitle({ subjectName, year, term, paperNumber }) {
  return [subjectName, year, term, paperNumber].filter(Boolean).join(' ')
}
export function makeStoragePath({ subjectId, year, fileName }) {
  return 'papers/' + subjectId + '/' + year + '/paper-' + crypto.randomUUID() + '-' + fileName.replace(/[^a-zA-Z0-9._-]/g,'_')
}
export async function uploadPdfToStorage(file, path) {
  const { error } = await supabase.storage.from(PAPERS_BUCKET).upload(path,file,{ contentType:'application/pdf', upsert:false })
  if (error) throw error
  return supabase.storage.from(PAPERS_BUCKET).getPublicUrl(path).data.publicUrl
}
export async function savePaperDocument({ subjectId, year, term, paperNumber, title, url }) {
  const { data:existing, error:lookupError } = await supabase.from('past_papers').select('id')
    .eq('subject_id',subjectId).eq('year',year).eq('term',term).eq('paper_number',paperNumber).limit(1).maybeSingle()
  if (lookupError) throw lookupError
  const values = { subject_id:subjectId, year, term, paper_number:paperNumber, title, paper_url:url }
  const { data, error } = existing
    ? await supabase.from('past_papers').update(values).eq('id',existing.id).select('id').single()
    : await supabase.from('past_papers').insert(values).select('id').single()
  if (error) throw error
  return { id:data.id, created:!existing }
}
export async function updatePaperUrl(id, url) {
  const { error } = await supabase.from('past_papers').update({ paper_url:url }).eq('id',id)
  if (error) throw error
}
export async function updatePaperDetails(id, { title, term, paperNumber }) {
  const { error } = await supabase.from('past_papers').update({ title, term:term || null, paper_number:paperNumber || null }).eq('id',id)
  if (error) throw error
}
export async function deleteStorageFile(publicUrl) {
  if (!publicUrl) return
  let path
  try {
    const marker = '/object/public/' + PAPERS_BUCKET + '/'
    const pathname = new URL(publicUrl).pathname
    const index = pathname.indexOf(marker)
    if (index < 0) return
    path = decodeURIComponent(pathname.slice(index + marker.length))
  } catch { return }
  const { error } = await supabase.storage.from(PAPERS_BUCKET).remove([path])
  if (error) throw error
}
export async function deletePaper(id, paperUrl) {
  await deleteStorageFile(paperUrl)
  const { error } = await supabase.from('past_papers').delete().eq('id',id)
  if (error) throw error
}
