'use client'

import { useEffect, useRef } from 'react'
import styles from './strata.module.css'
import { courses } from '@/lib/courses'

export default function StrataLandingPage() {
  const markerRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const RAIL_HEIGHT = 220
  const MAX_DEPTH_M = 300

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement
      const scrollPercent = window.scrollY / (doc.scrollHeight - window.innerHeight)
      const clamped = Math.min(Math.max(scrollPercent, 0), 1)
      if (markerRef.current) markerRef.current.style.top = `${clamped * RAIL_HEIGHT}px`
      if (labelRef.current) labelRef.current.textContent = `${Math.round(clamped * MAX_DEPTH_M)} m`
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      <div className={styles.depthRail}>
        <div ref={markerRef} className={styles.depthMarker} style={{ top: 0 }} />
      </div>
      <div ref={labelRef} className={styles.depthLabel}>0 m</div>

      <nav className={styles.nav}>
        <div className={styles.logo}>STRATA<span className={styles.logoLight}>LMS</span></div>
        <a href="/login" className={styles.navCta}>MASUK</a>
      </nav>

      <section className={styles.hero}>
        <div className={styles.strataBand} style={{ top: '20%' }} />
        <div className={styles.strataBand} style={{ top: '45%' }} />
        <div className={styles.strataBand} style={{ top: '68%' }} />
        <div className={styles.strataBand} style={{ top: '85%' }} />
        <div className={styles.heroContent}>
          <div className={styles.eyebrow}>Program Studi Teknik Pertambangan</div>
          <h1 className={styles.h1}>SETIAP<br />LAPISAN<br />LEVEL BARU</h1>
          <p className={styles.heroP}>
            Belajar teknik pertambangan bukan dengan menghafal slide, tapi dengan
            menggali — dari permukaan sampai ke lapisan yang paling teknis.
          </p>
          <a href="#courses" className={styles.cta}>MULAI MENGGALI ↓</a>
        </div>
      </section>

      <section className={styles.courses} id="courses">
        <div className={styles.sectionHead}>
          <div className={styles.eyebrowDark}>Log Bor — {courses.length} Modul Inti</div>
          <h2 className={styles.h2}>Setiap modul adalah kedalaman baru</h2>
        </div>

        <div className={styles.strataList}>
          {courses.map((course) => (
            <div className={styles.layer} key={course.slug}>
              <div className={styles.layerDepth}>{course.depthRange}</div>
              <div>
                <h3 className={styles.layerTitle}>{course.title}</h3>
                <p className={styles.layerDesc}>{course.description}</p>
                <span className={styles.layerSwatch} style={{ background: course.color }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <div>© POLITEKNIK BATULICIN — TEKNIK PERTAMBANGAN</div>
        <div>STRATALMS / 2026</div>
      </footer>
    </>
  )
}
