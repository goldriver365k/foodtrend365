export interface NewsItem {
  id: string
  title: string
  ministry: string
  /** YYYY-MM-DD */
  date: string
  url: string
}

export interface NewsSnapshot {
  collectedAt: string
  items: NewsItem[]
}
