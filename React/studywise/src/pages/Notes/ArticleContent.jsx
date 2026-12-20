import { Fragment } from 'react'

function InlineText({ text = '' }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : <Fragment key={i}>{part}</Fragment>)
}

export function ArticleContent({ blocks = [] }) {
  return <div className="article-content">{blocks.map((block, i) => {
    const text = block.text || ''
    switch (block.type) {
      case 'heading': return <h2 key={i}><InlineText text={text}/></h2>
      case 'subheading': return <h3 key={i}><InlineText text={text}/></h3>
      case 'bullets':
      case 'numbered': {
        const List = block.type === 'bullets' ? 'ul' : 'ol'
        return <List key={i}>{text.split('\n').filter(Boolean).map((line, n) => <li key={n}><InlineText text={line}/></li>)}</List>
      }
      case 'table': {
        const rows = text.split('\n').filter(Boolean).map(line => line.split('|').map(cell => cell.trim()))
        return <div className="article-table-wrap" key={i}><table><thead><tr>{(rows[0] || []).map((c,n) => <th key={n}><InlineText text={c}/></th>)}</tr></thead>
          <tbody>{rows.slice(1).map((row,n) => <tr key={n}>{row.map((c,j) => <td key={j}><InlineText text={c}/></td>)}</tr>)}</tbody></table></div>
      }
      case 'image': return block.url ? <figure key={i}><img src={block.url} alt={text || 'Article illustration'} loading="lazy"/>{text && <figcaption>{text}</figcaption>}</figure> : null
      case 'example': return <aside className="article-example" key={i}><strong>Example</strong><p><InlineText text={text}/></p></aside>
      default: return <p key={i}><InlineText text={text}/></p>
    }
  })}</div>
}
