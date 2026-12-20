import { useRef } from 'react'

const types = [
  ['paragraph','Paragraph'], ['heading','Heading'], ['subheading','Subheading'],
  ['bullets','Bulleted list'], ['numbered','Numbered list'], ['table','Table'],
  ['image','Image'], ['example','Example'],
]

export default function ArticleEditor({ blocks, onChange }) {
  const fields = useRef({})
  function update(index, patch) {
    onChange(blocks.map((block, i) => i === index ? { ...block, ...patch } : block))
  }
  function bold(index) {
    const field = fields.current[index]
    if (!field) return
    const start = field.selectionStart
    const end = field.selectionEnd
    const text = blocks[index].text || ''
    update(index, { text: text.slice(0,start) + '**' + (text.slice(start,end) || 'bold text') + '**' + text.slice(end) })
    requestAnimationFrame(() => field.focus())
  }
  function move(index, offset) {
    const next = [...blocks]
    ;[next[index], next[index + offset]] = [next[index + offset], next[index]]
    onChange(next)
  }
  return <div className="article-editor">
    <p className="editor-help">Add content blocks. Select text and use Bold to emphasize it.</p>
    {blocks.map((block, i) => <div className="editor-block" key={i}>
      <div className="editor-toolbar">
        <select aria-label={'Block ' + (i+1) + ' type'} value={block.type} onChange={e => update(i,{ type:e.target.value })}>
          {types.map(([value,label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {block.type !== 'image' && <button type="button" onClick={() => bold(i)}><b>Bold</b></button>}
        <button type="button" disabled={i === 0} onClick={() => move(i,-1)} aria-label="Move block up">↑</button>
        <button type="button" disabled={i === blocks.length-1} onClick={() => move(i,1)} aria-label="Move block down">↓</button>
        <button type="button" onClick={() => onChange(blocks.filter((_,n) => n !== i))}>Remove</button>
      </div>
      {block.type === 'image' && <input aria-label="Image URL" type="url" placeholder="https://… image URL" value={block.url || ''} onChange={e => update(i,{url:e.target.value})}/>}
      <textarea ref={el => { fields.current[i] = el }} aria-label={'Block ' + (i+1) + ' text'}
        placeholder={block.type === 'table' ? 'Column 1 | Column 2\nValue 1 | Value 2' : ['bullets','numbered'].includes(block.type) ? 'One item per line' : block.type === 'image' ? 'Image caption / description' : 'Write here…'}
        rows={block.type === 'heading' || block.type === 'subheading' || block.type === 'image' ? 2 : 4}
        value={block.text || ''} onChange={e => update(i,{text:e.target.value})}/>
    </div>)}
    <button className="admin-btn" type="button" onClick={() => onChange([...blocks,{type:'paragraph',text:''}])}>+ Add content block</button>
  </div>
}
