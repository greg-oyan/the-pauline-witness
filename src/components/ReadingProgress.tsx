import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export default function ReadingProgress() {
  const { pathname } = useLocation()
  const fill = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = fill.current
    const article = element?.closest('article')
    const header = document.querySelector('.site-header')
    if (!element || !article) return

    let frame = 0
    const update = () => {
      frame = 0
      const { top, height } = article.getBoundingClientRect()
      const headerHeight = header?.clientHeight ?? 0
      const travel = height - window.innerHeight + headerHeight
      const progress = travel > 0 ? Math.max(0, Math.min(1, (headerHeight - top) / travel)) : 0
      element.style.transform = `scaleX(${progress})`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(article)
    if (header) observer.observe(header)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    update()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [pathname])

  return <div className="reading-progress" aria-hidden="true"><span ref={fill} /></div>
}
