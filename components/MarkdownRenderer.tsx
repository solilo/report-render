'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import 'katex/dist/katex.min.css'

interface MarkdownRendererProps {
  content: string
  contentType: 'markdown' | 'html'
}

export function MarkdownRenderer({ content, contentType }: MarkdownRendererProps) {
  if (contentType === 'html') {
    // For HTML content, don't add any prose classes - preserve original styles
    return <div dangerouslySetInnerHTML={{ __html: content }} />
  }

  return (
    <article className="prose prose-lg max-w-none
      prose-headings:font-semibold prose-headings:text-[#202124] prose-headings:mt-8 prose-headings:mb-4 prose-headings:scroll-mt-24
      prose-h1:text-3xl prose-h1:font-bold prose-h1:border-b prose-h1:border-[#dadce0] prose-h1:pb-4
      prose-h2:text-2xl prose-h2:font-semibold prose-h2:mt-10 prose-h2:mb-4
      prose-h3:text-xl prose-h3:font-semibold prose-h3:mt-8 prose-h3:mb-3
      prose-h4:text-lg prose-h4:font-medium prose-h4:mt-6 prose-h4:mb-2
      prose-p:text-[#202124] prose-p:leading-7 prose-p:my-4
      prose-a:text-[#1a73e8] prose-a:no-underline prose-a:font-medium hover:prose-a:underline prose-a:decoration-2 prose-a:underline-offset-2
      prose-strong:text-[#202124] prose-strong:font-semibold
      prose-em:text-[#5f6368]
      prose-code:text-[#d73a49] prose-code:bg-[#f6f8fa] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
      prose-pre:bg-[#1e1e1e] prose-pre:border prose-pre:border-[#30363d] prose-pre:rounded-lg prose-pre:shadow-lg
      prose-blockquote:border-l-4 prose-blockquote:border-[#4285f4] prose-blockquote:bg-[#f8f9fa] prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:my-6 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
      prose-ul:my-4 prose-ul:pl-6 prose-ul:space-y-2
      prose-ol:my-4 prose-ol:pl-6 prose-ol:space-y-2
      prose-li:text-[#202124] prose-li:marker:text-[#5f6368]
      prose-table:my-6 prose-table:w-full prose-table:border-collapse prose-table:border prose-table:border-[#dadce0]
      prose-thead:bg-[#f8f9fa]
      prose-th:border prose-th:border-[#dadce0] prose-th:px-4 prose-th:py-3 prose-th:text-left prose-th:font-semibold prose-th:text-[#202124]
      prose-td:border prose-td:border-[#dadce0] prose-td:px-4 prose-td:py-3 prose-td:text-[#202124]
      prose-tr:nth-child-even:bg-[#f8f9fa]
      prose-img:rounded-lg prose-img:shadow-md prose-img:my-6
      prose-hr:border-[#dadce0] prose-hr:my-8
    ">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeRaw]}
        components={{
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '')
            return !inline && match ? (
              <div className="relative group">
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={match[1]}
                  PreTag="div"
                  customStyle={{
                    borderRadius: '0.5rem',
                    margin: '1rem 0',
                  }}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              </div>
            ) : (
              <code className={className} {...props}>
                {children}
              </code>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  )
}
