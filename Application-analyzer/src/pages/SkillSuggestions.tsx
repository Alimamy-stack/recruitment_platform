import { useEffect, useRef } from 'react'
import { mountSkillSuggestions } from './skillSuggestions.mjs'

export default function SkillSuggestions() {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!host.current) return
    return mountSkillSuggestions(host.current)
  }, [])
  return <div ref={host} />
}
