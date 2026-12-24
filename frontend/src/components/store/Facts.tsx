/** Structured data for search engines. `<` is escaped so no text can ever close the script and run as code. */
export const Facts = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
);
