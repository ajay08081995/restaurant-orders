import { licenseUrl, PHOTOS, PLACES } from './photos'

export const CreditsPage = () => (
  <main className="start">
    <h1>Photo credits</h1>
    <p>These photos show each kind of dish. What you are served may look different, and the home page photos were taken in other places.</p>
    <ul className="credits">
      {[...PHOTOS, ...PLACES.map((p) => ({ ...p, dish: 'Home page' }))].map((p) => (
        <li key={p.file}>
          <strong>{p.dish}</strong>
          <span>
            <a href={p.page} target="_blank" rel="noreferrer">{p.title}</a> by {p.by},{' '}
            <a href={licenseUrl(p.license)} target="_blank" rel="noreferrer">{p.license}</a>, resized
          </span>
        </li>
      ))}
    </ul>
  </main>
)
