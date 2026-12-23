import { useLocation } from 'react-router-dom'

export default function useDraftPreview() {
  const { search } = useLocation()
  return [search, window.location.search].some((query) => new URLSearchParams(query).get('preview') === 'drafts')
}
