import { ref } from 'vue'
import { parseCsvFileRaw, applyCsvStrategy, type CsvParseResult, type CsvValidationStrategy } from '../utils/csvUtils'
import type { ProcessedData } from '../types'
import { useSettings } from './useSettings'

export interface ProcessFileResult {
  data: ProcessedData
}

export interface ProcessFileValidationNeeded {
  needsValidation: true
  parseResult: CsvParseResult
}

export type ProcessFileOutcome = ProcessFileResult | ProcessFileValidationNeeded

export function useCsvProcessor() {
  const rawData = ref<string[][]>([])
  const headers = ref<string[]>([])
  const rows = ref<(string | null)[][]>([])
  const originalRowCount = ref(0)
  const filteredRowCount = ref(0)
  const { settings } = useSettings()

  function processDataToResult(data: string[][], validationNotice?: string): ProcessedData {
    if (data.length === 0) {
      throw new Error('CSV file is empty')
    }

    rawData.value = data
    headers.value = data[0] as string[]
    originalRowCount.value = data.length - 1

    let filteredRows = data.slice(1)
    if (settings.autoFilterEmptyRows) {
      filteredRows = filteredRows.filter(row => {
        return row[2] !== null && row[2] !== undefined && row[2].trim() !== ''
      })
    }

    const processedRows = filteredRows.map(row => {
      const newRow = [...row]
      if (newRow.length > 6) {
        newRow.splice(6, 1)
      }
      return newRow.map(cell => cell ?? null)
    })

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
      filteredRowCount: processedRows.length,
      validationNotice
    }
  }

  async function processFile(file: File): Promise<ProcessFileOutcome> {
    const parseResult = await parseCsvFileRaw(file, settings.csvDelimiter)

    if (parseResult.data.length === 0) {
      throw new Error('CSV file is empty')
    }

    if (parseResult.problematicRowIndices.length === 0) {
      const result = processDataToResult(parseResult.data)
      return { data: result }
    }

    return {
      needsValidation: true,
      parseResult
    }
  }

  function processFileWithStrategy(
    parseResult: CsvParseResult,
    strategy: CsvValidationStrategy
  ): ProcessedData | null {
    const { data, notice } = applyCsvStrategy(parseResult, strategy)

    if (strategy === 'abort' || data.length === 0) {
      return null
    }

    return processDataToResult(data, notice)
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
    processFileWithStrategy,
    updateRow,
    getProcessedData
  }
}

