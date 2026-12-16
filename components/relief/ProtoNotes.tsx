import type { ReactNode } from 'react'

// Below the hero on each prototype: what it does and how to drive it, then a
// type specimen for the font comparison (ART_DIRECTION §5).
export function ProtoNotes({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="notes" aria-labelledby="notes-title">
      <h2 id="notes-title">{title}</h2>
      {children}
      <div className="specimen" lang="vi">
        <p>Nguyễn Minh · Hà Nội · Đông Hồ · ở đây ưng ý · Strasbourg</p>
        <p style={{ fontStyle: 'italic' }}>Nguyễn Minh · Hà Nội · Đông Hồ · ở đây ưng ý · Strasbourg</p>
        <p className="ui" style={{ fontSize: 13 }}>Nguyễn Minh · Hà Nội · Đông Hồ · ở đây ưng ý · Strasbourg</p>
        <p className="mono" style={{ fontSize: 13 }}>Nguyễn Minh · Hà Nội · Đông Hồ · ở đây ưng ý · Strasbourg · 0123456789</p>
      </div>
      <p>
        <a href="/lab/hero-a">Prototype A</a> · <a href="/lab/hero-b">Prototype B</a> · <a href="/lab/hero-c">Prototype C</a>
      </p>
    </section>
  )
}
