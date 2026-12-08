import { describe, expect, it } from 'vitest'
import { fileToHtml, validateFile, MAX_FILE_BYTES } from '../src/lib/importFile'

describe('validateFile', () => {
  it('accepts .txt and .md', () => {
    expect(validateFile('notes.txt', 10)).toBeNull()
    expect(validateFile('README.MD', 10)).toBeNull()
  })
  it('rejects other types', () => {
    expect(validateFile('report.pdf', 10)).toMatch(/Unsupported file type/)
    expect(validateFile('noextension', 10)).toMatch(/Unsupported file type/)
  })
  it('rejects files over 1 MB and empty files', () => {
    expect(validateFile('big.md', MAX_FILE_BYTES + 1)).toMatch(/too large/)
    expect(validateFile('empty.txt', 0)).toMatch(/empty/)
  })
})

describe('fileToHtml', () => {
  it('converts markdown headings, lists and bold', () => {
    const { title, html } = fileToHtml('Plan.md', '# Title\n\n## Sub\n\n- one\n- two\n\n1. first\n\n**bold**')
    expect(title).toBe('Plan')
    expect(html).toContain('<h1>Title</h1>')
    expect(html).toContain('<h2>Sub</h2>')
    expect(html).toMatch(/<ul>\s*<li>one<\/li>/)
    expect(html).toContain('<ol>')
    expect(html).toContain('<strong>bold</strong>')
  })
  it('turns .txt into escaped paragraphs', () => {
    const { title, html } = fileToHtml('hello.txt', 'Line <1>\n\nSecond para')
    expect(title).toBe('hello')
    expect(html).toBe('<p>Line &lt;1&gt;</p><p>Second para</p>')
  })
  it('throws on whitespace-only content', () => {
    expect(() => fileToHtml('blank.txt', '   ')).toThrow(/empty/)
  })
})
