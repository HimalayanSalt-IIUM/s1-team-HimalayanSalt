import { useEffect, useMemo, useState } from 'react'
import {
  TAG,
  subscribeToTag,
  addTag,
  updateTag,
  deleteTag,
} from '../data/AllergenHalalService.js'
import {
  filterCachedItemsByTag,
  loadCachedMenuItems,
  saveCachedMenuItems,
} from '../offline/allergenHalalOffline.js'

export function useAllergenHalal(initialItems = []) {
  const [selectedTag, setSelectedTag] = useState('All')
  const [items, setItems] = useState(() =>
    Array.isArray(initialItems) && initialItems.length > 0
      ? initialItems
      : loadCachedMenuItems()
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isOfflineData, setIsOfflineData] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError('')

    const unsubscribe = subscribeToTag(
      selectedTag,
      (liveItems) => {
        setItems(liveItems)
        setIsOfflineData(false)
        setLoading(false)
        if (selectedTag === 'All') {
          saveCachedMenuItems(liveItems)
        }
      },
      (err) => {
        const cached = filterCachedItemsByTag(loadCachedMenuItems(), selectedTag)
        setItems(cached)
        setIsOfflineData(true)
        setError(err instanceof Error ? err.message : 'Unable to sync tags')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [selectedTag])

  const availableTags = useMemo(() => TAG, [])

  return {
    selectedTag,
    setSelectedTag,
    availableTags,
    items,
    loading,
    error,
    isOfflineData,
    addTag,
    updateTag,
    deleteTag,
  }
}
