import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { photoFile } from '../photos'

/** The café photo, with the 3D cup over it once that has loaded. Without WebGL the photo stays as it is. */
export function HeroStage() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stop: (() => void) | undefined
    let here = true
    import('./cupScene')
      .then(({ startCupScene }) => {
        if (!here) return
        stop = startCupScene(canvas.current!, !!still, () => setReady(false))
        setReady(true)
      })
      .catch(console.warn)
    return () => {
      here = false
      stop?.()
    }
  }, [still])

  return (
    <div className={`hero-stage ${ready ? 'ready' : ''}`}>
      <img className="home-hero-photo" src={photoFile('cafe')} alt="Two cups of coffee on a long wooden café table in warm light" />
      <canvas ref={canvas} className="hero-3d" aria-hidden="true" />
    </div>
  )
}
