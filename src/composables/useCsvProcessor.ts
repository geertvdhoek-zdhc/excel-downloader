import { ref } from 'vue'
import { parseCsvFile } from '../utils/csvUtils'
import type { ProcessedData } from '../types'
import { useSettings } from './useSettings'

export function useCsvProcessor() {
  const rawData = ref<string[][]>([])
  const headers = ref<string[]>([])
  const rows = ref<(string | null)[][]>([])
  const originalRowCount = ref(0)
  const filteredRowCount = ref(0)
  const { settings } = useSettings()

  async function processFile(file: File): Promise<ProcessedData> {
    const data = await parseCsvFile(file, settings.csvDelimiter)
    
    if (data.length === 0) {
      throw new Error('CSV file is empty')
    }

    rawData.value = data
    headers.value = data[0] as string[]
    originalRowCount.value = data.length - 1 // Exclude header

    // Filter rows where column C (index 2) is empty (if auto-filter is enabled)
    let filteredRows = data.slice(1)
    if (settings.autoFilterEmptyRows) {
      filteredRows = filteredRows.filter(row => {
        return row[2] !== null && row[2] !== undefined && row[2].trim() !== ''
      })
    }

    // Remove column G (index 6) if it exists
    const processedRows = filteredRows.map(row => {
      const newRow = [...row]
      if (newRow.length > 6) {
        newRow.splice(6, 1) // Remove column G
      }
      return newRow.map(cell => cell ?? null)
    })

    // Update headers if column G was removed
    const processedHeaders = headers.value.length > 6 
      ? headers.value.filter((_, index) => index !== 6)
      : headers.value

    rows.value = processedRows
    filteredRowCount.value = processedRows.length
    headers.value = processedHeaders

    return {
      headers: processedHeaders,
      rows: processedRows,
      originalRowCount: originalRowCount.value,
      filteredRowCount: filteredRowCount.value
    }
  }

  function updateRow(rowIndex: number, columnIndex: number, value: string | null) {
    if (rows.value[rowIndex]) {
      rows.value[rowIndex][columnIndex] = value
    }
  }

  function getProcessedData(): ProcessedData {
    return {
      headers: headers.value,
      rows: rows.value,
      originalRowCount: originalRowCount.value,
      filteredRowCount: filteredRowCount.value
    }
  }

  return {
    headers,
    rows,
    originalRowCount,
    filteredRowCount,
    processFile,
    updateRow,
    getProcessedData
  }
}

