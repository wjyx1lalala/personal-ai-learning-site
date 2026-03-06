export function filterGlossaryItems(items, searchText, selectedTag) {
  let result = items

  if (selectedTag) {
    result = result.filter((item) => item.tags?.includes(selectedTag))
  }

  if (searchText) {
    const lowerSearch = searchText.toLowerCase()
    result = result.filter(
      (item) =>
        item.term.toLowerCase().includes(lowerSearch) ||
        item.definition?.toLowerCase().includes(lowerSearch) ||
        item.analogy?.toLowerCase().includes(lowerSearch),
    )
  }

  return result
}

export function countTagItems(items, tagValue) {
  return items.filter((item) => item.tags?.includes(tagValue)).length
}
