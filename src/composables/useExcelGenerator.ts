import { convertToExcel } from '../utils/excelUtils'
import type { ProcessedData } from '../types'

export function useExcelGenerator() {
  async function generateExcel(data: ProcessedData): Promise<Blob> {
    return await convertToExcel(data.rows, data.headers)
  }

  return {
    generateExcel
  }
}

