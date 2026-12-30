import { QRCodeCanvas } from 'qrcode.react'
import { useRef, useState } from 'react'
import { RESTAURANT_NAME } from '../brand'
import { publicUrl } from '../store/config'
import { Modal } from './Modal'

type Props = {
  title: string
  /** Heading drawn on the shared picture, under the restaurant's name. */
  heading: string
  /** Sentence sent with the link. */
  text: string
  url: string
  fileName: string
  note?: string
  onClose: () => void
}

/** The code alone means little in a chat, so the shared picture also says whose it is. */
function drawCard(code: HTMLCanvasElement, heading: string) {
  const card = document.createElement('canvas')
  card.width = 800
  card.height = 1000
  const c = card.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 800, 1000)
  c.textAlign = 'center'
  c.fillStyle = '#7a4322'
  c.font = "600 64px 'Playfair Display Variable', Georgia, serif"
  c.fillText(RESTAURANT_NAME, 400, 120, 720)
  c.fillStyle = '#231a15'
  c.font = "600 40px 'Figtree Variable', sans-serif"
  c.fillText(heading, 400, 190, 720)
  c.imageSmoothingEnabled = false
  c.drawImage(code, 100, 240, 600, 600)
  c.fillStyle = '#6a594c'
  c.font = "400 32px 'Figtree Variable', sans-serif"
  c.fillText('Scan with your phone camera', 400, 910, 720)
  return card
}

export function ShareSheet({ title, heading, text, url, fileName, note, onClose }: Props) {
  const code = useRef<HTMLCanvasElement>(null)
  const [message, setMessage] = useState('')

  const picture = () => drawCard(code.current!, heading)

  const share = async () => {
    setMessage('')
    try {
      const blob = await new Promise<Blob | null>((done) => picture().toBlob(done, 'image/png'))
      const files = blob ? [new File([blob], fileName, { type: 'image/png' })] : []
      // Some apps drop the link when a picture is attached, so the text carries it too.
      if (files.length && navigator.canShare?.({ files })) await navigator.share({ files, title, text: `${text} ${url}` })
      else await navigator.share({ title, text, url })
    } catch (e) {
      // Closing the phone's share panel is not a failure.
      if ((e as Error).name !== 'AbortError') setMessage('Sharing did not open. Copy the link instead.')
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Link copied')
    } catch {
      setMessage('Could not copy. Select the link above and copy it.')
    }
  }

  const save = () => {
    const a = document.createElement('a')
    a.href = picture().toDataURL('image/png')
    a.download = fileName
    a.click()
    setMessage('QR picture saved')
  }

  return (
    <Modal title={title} onClose={onClose}>
      <div className="share">
        <QRCodeCanvas ref={code} value={url} size={600} marginSize={2} role="img" aria-label={`QR code for ${heading}`} />
        <p className="share-url">{url}</p>
        {note && <p className="muted">{note}</p>}
        {'share' in navigator && <button type="button" className="btn primary" onClick={share}>Share</button>}
        <div className="share-ways">
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <button type="button" className="btn" onClick={copy}>Copy link</button>
          <button type="button" className="btn" onClick={save}>Save QR</button>
        </div>
        <p className="share-done" role="status">{message}</p>
      </div>
    </Modal>
  )
}

export const ShareWebsite = ({ url, onClose }: { url: string; onClose: () => void }) => (
  <ShareSheet
    title="Share website"
    heading="See our menu"
    text={`See the menu at ${RESTAURANT_NAME}:`}
    url={url}
    fileName="website-qr.png"
    onClose={onClose}
  />
)

export const ShareFreeTables = ({ onClose }: { onClose: () => void }) => (
  <ShareSheet
    title="Share free tables"
    heading="See free tables"
    text={`See which tables are free at ${RESTAURANT_NAME}:`}
    url={`${publicUrl}/tables`}
    fileName="free-tables-qr.png"
    onClose={onClose}
  />
)
