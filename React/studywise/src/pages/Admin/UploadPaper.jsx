import { getOperationError } from '../../utils/displayErrors'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Footer from '../../components/Footer/Footer'
import Header from '../../components/Header/Header'
import { ChevronRightIcon, DocumentIcon, InfoIcon } from '../../components/icons/Icons'
import { SUBJECTS } from '../../data/dashboardData'
import {
  buildPaperTitle,
  makeStoragePath,
  savePaperDocument,
  uploadPdfToStorage,
} from './adminPapers'
import { getSubjectName } from '../Papers/subjectMeta'
import './Admin.css'
import './UploadPaper.css'

const YEARS = Array.from({ length: 10 }, (_, index) => 2026 - index)
const TERMS = ['Term 1', 'Term 2', 'Term 3']
const PAPER_NUMBERS = ['Paper 1', 'Paper 2', 'Paper 3']

const emptyForm = {
  subjectId: '',
  year: '',
  term: '',
  paperNumber: '',
  file: null,
}

export default function UploadPaper() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [form, setForm] = useState(emptyForm)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)

  function chooseFile(file) {
    setErrorMessage('')
    setSuccessMessage('')
    if (file && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMessage('Choose a PDF file to upload.')
      return
    }
    updateField('file', file || null)
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    const { subjectId, year, term, paperNumber, file } = form

    if (!subjectId || !year || !term || !paperNumber) {
      setErrorMessage('Choose a subject, year, term and paper number.')
      return
    }

    if (!file) {
      setErrorMessage('Choose a PDF file to upload.')
      return
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMessage('Only PDF files are allowed.')
      return
    }

    setLoading(true)
    try {
      const subjectName = getSubjectName(subjectId)
      const title = buildPaperTitle({ subjectName, year, term, paperNumber })

      const storagePath = makeStoragePath({
        subjectId,
        year,
        fileName: file.name,
      })
      const publicUrl = await uploadPdfToStorage(file, storagePath)

      const result = await savePaperDocument({
        subjectId,
        year: Number(year),
        term,
        paperNumber,
        title,
        url: publicUrl,
      })

      setSuccessMessage(title + (result.created ? ' uploaded.' : ' updated.'))
      setForm({ ...emptyForm })
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      setErrorMessage(getOperationError(error, 'Upload failed. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-page upload-paper">
      <Header />
      <main id="main-content" className="admin-page__main upload-paper__main">
        <button type="button" className="admin-back upload-paper__back" onClick={() => navigate('/admin')}>
          <ChevronRightIcon width={17} height={17} style={{ transform:'rotate(180deg)' }}/>
          Back to Dashboard
        </button>

        <section className="upload-paper__hero" aria-labelledby="upload-paper-title">
          <span className="upload-paper__hero-icon"><DocumentIcon width={32} height={32}/></span>
          <div>
            <p className="upload-paper__eyebrow">Content management</p>
            <h1 id="upload-paper-title">Upload Past Paper</h1>
            <p>Add a question paper PDF to the StudyWise library.</p>
          </div>
          <div className="upload-paper__hero-art" aria-hidden="true"><DocumentIcon width={66} height={66}/></div>
        </section>

        <form className="upload-paper__layout" onSubmit={handleSubmit}>
          <div className="upload-paper__panel">
            <div className="upload-paper__section-title"><span>01</span><div><h2>Paper details</h2>
              <p>Choose where this paper belongs.</p></div></div>
            <div className="upload-paper__fields">
              <label>Subject
                <select value={form.subjectId} onChange={e => updateField('subjectId',e.target.value)} required>
                  <option value="">Select subject</option>
                  {SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label>Year
                <select value={form.year} onChange={e => updateField('year',e.target.value)} required>
                  <option value="">Select year</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </label>
              <label>Term
                <select value={form.term} onChange={e => updateField('term',e.target.value)} required>
                  <option value="">Select term</option>
                  {TERMS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              <label>Paper number
                <select value={form.paperNumber} onChange={e => updateField('paperNumber',e.target.value)} required>
                  <option value="">Select paper</option>
                  {PAPER_NUMBERS.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            </div>

            <div className="upload-paper__section-title upload-paper__section-title--file">
              <span>02</span><div><h2>Question paper file</h2><p>Choose the PDF students will open.</p></div>
            </div>
            <label className={'upload-paper__drop' + (dragging ? ' is-dragging' : '')}
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => {
                e.preventDefault(); setDragging(false)
                if (e.dataTransfer.files[0]) {
                  if (fileInputRef.current) fileInputRef.current.value = ''
                  chooseFile(e.dataTransfer.files[0])
                }
              }}>
              <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" disabled={loading}
                onChange={e => chooseFile(e.target.files?.[0])}/>
              <span className="upload-paper__file-icon" aria-hidden="true">
                <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>
                </svg>
              </span>
              <strong>{form.file ? form.file.name : 'Choose a PDF file'}</strong>
              <span>{form.file ? Math.max(1, Math.round(form.file.size / 1024)) + ' KB · Click to change' : 'Click to browse or drag and drop here'}</span>
            </label>
            {errorMessage && <p className="admin-alert admin-alert--error" role="alert">{errorMessage}</p>}
            {successMessage && <p className="admin-alert admin-alert--success" role="status">{successMessage}</p>}
            <div className="upload-paper__actions">
              <button type="button" className="admin-btn" onClick={() => navigate('/admin')} disabled={loading}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn--primary" disabled={loading}>
                {loading ? 'Uploading…' : 'Upload Paper'}
              </button>
            </div>
          </div>

          <aside className="upload-paper__summary">
            <h2>Upload summary</h2>
            <p>Review your selections before uploading.</p>
            <dl>
              <div><dt>Subject</dt><dd>{form.subjectId ? getSubjectName(form.subjectId) : 'Not selected'}</dd></div>
              <div><dt>Year</dt><dd>{form.year || 'Not selected'}</dd></div>
              <div><dt>Term</dt><dd>{form.term || 'Not selected'}</dd></div>
              <div><dt>Paper</dt><dd>{form.paperNumber || 'Not selected'}</dd></div>
            </dl>
            <div className="upload-paper__tip"><InfoIcon width={19} height={19}/>
              <span>Use a clear PDF with the correct subject, year and paper number.</span>
            </div>
          </aside>
        </form>
      </main>
      <Footer />
    </div>
  )
}
