import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CONTACT, RESTAURANT_NAME } from './brand'
import { photoFile } from './photos'
import { Wordmark } from './StartPage'

const digits = (phone: string) => phone.replace(/\D/g, '')

const Way = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="contact-way">
    <h2>{title}</h2>
    {children}
  </section>
)

export function ContactPage() {
  const { phone, whatsapp, email, address, hours, instagram } = CONTACT
  const none = !phone && !whatsapp && !email && !address && !hours.length && !instagram

  return (
    <div className="home">
      <header className="home-head">
        <Link to="/" className="home-link"><Wordmark /></Link>
        <Link className="btn round" to="/">Back to home</Link>
      </header>
      <main className="contact">
        <div className="contact-text">
          <h1>Contact us</h1>
          <p className="contact-lead">Questions, feedback or a big group? We are happy to hear from you.</p>
          {phone && <a className="btn primary round" href={`tel:+${digits(phone)}`}>Call us</a>}
          <div className="contact-ways">
            {phone && <Way title="Phone"><a href={`tel:+${digits(phone)}`}>{phone}</a></Way>}
            {whatsapp && <Way title="WhatsApp"><p>{whatsapp}</p></Way>}
            {email && <Way title="Email"><a href={`mailto:${email}`}>{email}</a></Way>}
            {instagram && <Way title="Instagram"><a href={instagram} target="_blank" rel="noreferrer">@{instagram.replace(/\/+$/, '').split('/').pop()}</a></Way>}
            {address && (
              <Way title="Address">
                <address>{address}</address>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${RESTAURANT_NAME}, ${address}`)}`} target="_blank" rel="noreferrer">Get directions</a>
              </Way>
            )}
            {hours.length > 0 && (
              <Way title="Opening hours">
                <dl>{hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>
              </Way>
            )}
          </div>
          {none && <p>Our contact details are not listed yet. Please speak to our staff at the counter.</p>}
          <p className="contact-note">Already at a table? Tell our staff directly, it is the quickest way to get help with an order.</p>
        </div>
        <img src={photoFile('latte')} alt="A cup of coffee with a leaf pattern beside a small plant" />
      </main>
    </div>
  )
}
