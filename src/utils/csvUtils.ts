import Papa from 'papaparse'

export type CsvValidationStrategy = 'merge' | 'skip' | 'abort'

export interface CsvParseResult {
  data: string[][]
  expectedColumns: number
  problematicRowIndices: number[]
}

/**
 * Normalizes CSV rows that have more columns than expected due to unquoted delimiters
 * within cell values (e.g. semicolons in the File column). Merges overflow columns
 * from the File column (index 3) back into a single cell.
 */
export function normalizeCsvRows(data: string[][], expectedColumns: number): string[][] {
  if (data.length === 0) return data

  return data.map((row) => {
    if (row.length < expectedColumns) {
      return [...row, ...Array(expectedColumns - row.length).fill('')]
    }
    if (row.length === expectedColumns) return row

    // Merge columns 4 through (n - 3) into the File column (index 3)
    // Structure: Chapter, Question, Answer Value, File, Accept review, Shared comment, Peer-review
    const firstThree = row.slice(0, 3)
    const fileColumnParts = row.slice(3, row.length - 3)
    const lastThree = row.slice(-3)

    const mergedFile = fileColumnParts.join(';').trim()

    return [...firstThree, mergedFile, ...lastThree]
  })
}

function getProblematicRowIndices(data: string[][], expectedColumns: number): number[] {
  const indices: number[] = []
  data.forEach((row, index) => {
    if (row.length !== expectedColumns) {
      indices.push(index)
    }
  })
  return indices
}

/**
 * Parses CSV without normalizing. Returns raw data and info about rows with
 * inconsistent column counts (likely due to unquoted delimiters in values).
 */
export function parseCsvFileRaw(file: File, delimiter: string = ';'): Promise<CsvParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        const textWithoutBom = text.replace(/^\ufeff/, '')

        Papa.parse(textWithoutBom, {
          delimiter,
          skipEmptyLines: false,
          complete: (results: Papa.ParseResult<string[]>) => {
            const data = results.data as string[][]
            const expectedColumns = data.length > 0 ? data[0].length : 7
            const problematicRowIndices = getProblematicRowIndices(data, expectedColumns)

            resolve({
              data,
              expectedColumns,
              problematicRowIndices
            })
          },
          error: (error: Error) => {
            reject(error)
          }
        })
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsText(file, 'utf-8')
  })
}

/**
 * Applies the chosen validation strategy and returns processed data with optional notice.
 */
export function applyCsvStrategy(
  parseResult: CsvParseResult,
  strategy: CsvValidationStrategy
): { data: string[][]; notice?: string } {
  const { data, expectedColumns, problematicRowIndices } = parseResult

  if (strategy === 'abort') {
    return { data: [] }
  }

  if (problematicRowIndices.length === 0) {
    return { data }
  }

  if (strategy === 'skip') {
    const skipSet = new Set(problematicRowIndices)
    const filtered = data.filter((_, index) => !skipSet.has(index))
    return {
      data: filtered,
      notice: `${problematicRowIndices.length} row(s) skipped (contained semicolons in values)`
    }
  }

  // strategy === 'merge'
  const normalized = normalizeCsvRows(data, expectedColumns)
  return {
    data: normalized,
    notice: `${problematicRowIndices.length} row(s) adjusted (semicolons in values were merged)`
  }
}

export function addBomToCsv(csvContent: string): string {
  return '\ufeff' + csvContent
}

export function processColumn4(value: string | null): string | null {
  if (!value || typeof value !== 'string') {
    return value
  }

  // Split by comma if multiple items exist
  const items = value.split(',').map(item => item.trim())
  // Add line break between items
  return items.join('\n')
}

export function convertToCsv(data: (string | null)[][], delimiter: string = ';'): string {
  return data.map(row => 
    row.map(cell => {
      // Escape cells that contain delimiter, newline, or quotes
      const cellStr = cell ?? ''
      if (cellStr.includes(delimiter) || cellStr.includes('\n') || cellStr.includes('"')) {
        return `"${cellStr.replace(/"/g, '""')}"`
      }
      return cellStr
    }).join(delimiter)
  ).join('\n')
}

