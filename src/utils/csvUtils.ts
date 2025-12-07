import Papa from 'papaparse'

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
            resolve(results.data as string[][])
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

