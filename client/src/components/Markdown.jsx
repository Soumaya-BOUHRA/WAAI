import ReactMarkdown from 'react-markdown'

function SafeLink({ href, children, ...props }) {
  const safe = typeof href === 'string' && /^https?:\/\//i.test(href)

  if (!safe) {
    return <span>{children}</span>
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  )
}

const components = { a: SafeLink }

export default function Markdown({ children, className = '' }) {
  if (!children) return null

  return (
    <div className={`md ${className}`.trim()}>
      <ReactMarkdown components={components} skipHtml>
        {children}
      </ReactMarkdown>
    </div>
  )
}
