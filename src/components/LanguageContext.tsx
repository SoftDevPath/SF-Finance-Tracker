'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { Language, translations } from '@/utils/translations'

interface LanguageContextProps {
  language: Language
  t: typeof translations['en']
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en')

  useEffect(() => {
    const saved = localStorage.getItem('erp_lang') as Language
    if (saved === 'en' || saved === 'am') {
      setLanguage(saved)
    }
  }, [])

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'am' : 'en'
    setLanguage(nextLang)
    localStorage.setItem('erp_lang', nextLang)
  }

  const t = translations[language]

  return (
    <LanguageContext.Provider value={{ language, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
