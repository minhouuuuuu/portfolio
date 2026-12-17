// Structured data in the server HTML, the way the Next guide writes it:
// `<` is escaped so the JSON can never close the script element.
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
