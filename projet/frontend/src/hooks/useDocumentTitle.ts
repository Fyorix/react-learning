import { useEffect } from 'react'

const APP_NAME = 'Covoiturage'

/** Titre de l'onglet : annoncé par les lecteurs d'écran à chaque changement de page. */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · ${APP_NAME}`
    return () => {
      document.title = APP_NAME
    }
  }, [title])
}
