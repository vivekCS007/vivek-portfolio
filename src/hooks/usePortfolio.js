import { useEffect, useState } from 'react'
import { profile } from '../data/profile.js'

export function usePortfolio() {
  const [panel, open] = useState(null)
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const [notice, setNotice] = useState('')
  const [emailFallback, setFallback] = useState(false)
  useEffect(() => {
    const theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]').content = dark ? '#151515' : '#f8f8f5'
    try {
      localStorage.setItem('vs-theme', theme)
    } catch {}
  }, [dark])
  useEffect(() => {
    function shortcut(e) {
      if (e.isComposing || e.repeat) return
      const palette = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'
      const terminal =
        e.code === 'Backquote' &&
        !e.shiftKey &&
        !e.altKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        !['INPUT', 'TEXTAREA'].includes(e.target.tagName)
      if (palette || terminal) {
        e.preventDefault()
        const name = palette ? 'palette' : 'terminal'
        open((old) => (old === name ? null : name))
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])
  function navigate(id) {
    open(null)
    requestAnimationFrame(() => {
      const section = document.getElementById(id)
      if (!section) return
      if (location.hash !== '#' + id) location.hash = id
      section.focus({ preventScroll: true })
      section.scrollIntoView({ block: 'start' })
    })
  }
  useEffect(() => {
    const section = document.getElementById(location.hash.slice(1))
    if (section) requestAnimationFrame(() => section.scrollIntoView())
  }, [])
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setNotice('Email address copied')
    } catch {
      setFallback(true)
      navigate('contact')
    }
  }
  function resume(download = false) {
    const a = document.createElement('a')
    a.href = profile.resume
    if (download || profile.resume.startsWith('data:')) a.download = 'Vivek-Sharma-Resume.pdf'
    else {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    }
    document.body.append(a)
    a.click()
    a.remove()
  }
  return {
    panel,
    open,
    dark,
    toggle: () => setDark((v) => !v),
    navigate,
    copyEmail,
    resume,
    notice,
    emailFallback,
  }
}
