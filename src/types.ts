export interface ProcessedData {
  headers: string[]
  rows: (string | null)[][]
  originalRowCount: number
  filteredRowCount: number
  validationNotice?: string
}

