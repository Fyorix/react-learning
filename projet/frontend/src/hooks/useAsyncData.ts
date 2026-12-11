import { useCallback, useEffect, useState, type DependencyList } from 'react'
import type { ApiError } from '../api/types'

interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: ApiError | null
}

/**
 * Charge des données à l'affichage puis à chaque changement de `deps`.
 * Une réponse périmée (dépendances modifiées ou composant démonté entre-temps) est ignorée :
 * sans cela, une réponse lente écraserait une réponse plus récente.
 */
export function useAsyncData<T>(load: () => Promise<T>, deps: DependencyList) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let stale = false
    setState((s) => ({ ...s, loading: true, error: null }))
    load()
      .then((data) => !stale && setState({ data, loading: false, error: null }))
      .catch((error: ApiError) => !stale && setState((s) => ({ ...s, loading: false, error })))
    return () => {
      stale = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version])

  /** Relance le chargement avec les mêmes dépendances. */
  const reload = useCallback(() => setVersion((v) => v + 1), [])
  /** Remplace les données sans rechargement (ex. réponse d'une action sur l'élément affiché). */
  const setData = useCallback((data: T) => setState({ data, loading: false, error: null }), [])

  return { ...state, reload, setData }
}
