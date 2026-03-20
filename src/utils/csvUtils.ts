import Papa from 'papaparse'

/**
 * Normalizes CSV rows that have more columns than expected due to unquoted delimiters
 * within cell values (e.g. semicolons in the File column). Merges overflow columns
 * from the File column (index 3) back into a single cell.
 */
export function normalizeCsvRows(data: string[][], expectedColumns: number): string[][] {
  if (data.length === 0) return data

  return data.map((row) => {
    if (row.length <= expectedColumns) return row

    // Merge columns 4 through (n - 3) into the File column (index 3)
    // Structure: Chapter, Question, Answer Value, File, Accept review, Shared comment, Peer-review
    const firstThree = row.slice(0, 3)
    const fileColumnParts = row.slice(3, row.length - 3)
    const lastThree = row.slice(-3)

    const mergedFile = fileColumnParts.join(';').trim()

    return [...firstThree, mergedFile, ...lastThree]
  })
}

export function parseCsvFile(file: File, delimiter: string = ';'): Promise<string[][]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        // Remove BOM if present
        const textWithoutBom = text.replace(/^\ufeff/, '')

        Papa.parse(textWithoutBom, {
          delimiter: delimiter,
          skipEmptyLines: false,
          complete: (results: Papa.ParseResult<string[]>) => {
            const data = results.data as string[][]
            // Determine expected column count from header
            const expectedColumns = data.length > 0 ? data[0].length : 7
            const normalized = normalizeCsvRows(data, expectedColumns)
            resolve(normalized)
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

