import type { GlossaryItem } from '../../types'

export function filterGlossaryItems(
  items: GlossaryItem[],
  searchText: string,
  selectedTag: string | null
): GlossaryItem[] {
  let result = items

  if (selectedTag) {
    result = result.filter((item) => item.tags?.includes(selectedTag))
  }

  if (searchText) {
    const lowerSearch = searchText.toLowerCase()
    result = result.filter(
      (item) =>
        item.term.toLowerCase().includes(lowerSearch) ||
        item.definition?.toLowerCase().includes(lowerSearch)
    )
  }

  return result
}

export function countTagItems(items: GlossaryItem[], tagValue: string): number {
  return items.filter((item) => item.tags?.includes(tagValue)).length
}
