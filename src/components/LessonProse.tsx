import { parseExplanation } from '../data/explanation'

/** Renders a lesson explanation: paragraphs, a bullet list, and Python samples. */
export function LessonProse({ source }: { source: string }) {
  const blocks = parseExplanation(source)
  return (
    <div className="space-y-4 text-[16px] leading-relaxed">
      {blocks.map((block, index) => {
        if (block.type === 'code') {
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-xl bg-[#1d2b29] p-3 text-[13px] leading-relaxed text-[#e7f3f0]"
            >
              <code>{block.code}</code>
            </pre>
          )
        }
        if (block.type === 'list') {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )
        }
        return <p key={index}>{block.text}</p>
      })}
    </div>
  )
}
