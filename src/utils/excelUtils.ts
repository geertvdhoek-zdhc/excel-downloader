import ExcelJS from 'exceljs'
import { processColumn4 } from './csvUtils'

export async function convertToExcel(data: (string | null)[][], headers: string[]): Promise<Blob> {
  // Create a new workbook
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Sheet1')
  
  // Write headers
  worksheet.addRow(headers)
  
  // Style headers (bold, wrap text)
  const headerRow = worksheet.getRow(1)
  headerRow.font = { bold: true }
  headerRow.alignment = { wrapText: true }
  
  // Write data with processed column 4
  data.forEach((row) => {
    const processedRow = [...row]
    // Process column 4 (index 3) to add line breaks
    if (processedRow[3] !== null && processedRow[3] !== undefined) {
      processedRow[3] = processColumn4(processedRow[3] as string) as string
    }
    
    const dataRow = worksheet.addRow(processedRow)
    dataRow.alignment = { wrapText: true }
    
    // Apply italic and gray styling to column E (index 4, 1-based = 5)
    const columnECell = dataRow.getCell(5)
    columnECell.font = { italic: true, color: { argb: 'FF808080' } }
    columnECell.alignment = { wrapText: true }
  })
  
  // Set column widths (approximately 30 characters)
  worksheet.columns.forEach(() => {
    worksheet.getColumn(worksheet.columns.length).width = 30
  })
  headers.forEach((_, index) => {
    worksheet.getColumn(index + 1).width = 30
  })
  
  // Add data validation for column E (index 4, 1-based = 5)
  const validOptions = ['Yes', 'N/A only onsite check', 'No']
  
  // Add data validation for column E
  if (data.length > 0 && headers.length >= 5) {
    worksheet.getCell('E2').dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: [`"${validOptions.join(',')}"`]
    }
    // Apply to all cells in column E
    for (let row = 2; row <= data.length + 1; row++) {
      const cell = worksheet.getCell(row, 5)
      cell.dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${validOptions.join(',')}"`]
      }
    }
  }
  
  // Add validation for column F (index 5, 1-based = 6) to make it mandatory
  if (headers.length >= 6 && data.length > 0) {
    for (let row = 2; row <= data.length + 1; row++) {
      const cell = worksheet.getCell(row, 6)
      cell.dataValidation = {
        type: 'textLength',
        operator: 'greaterThan',
        formulae: ['0'],
        allowBlank: false,
        showErrorMessage: true,
        errorTitle: 'Column F is mandatory',
        error: "If Column E is 'Yes', provide a reference to the right document. If 'No', provide an explanation."
      }
    }
  }
  
  // Generate Excel file buffer
  const buffer = await workbook.xlsx.writeBuffer()
  
  return new Blob([buffer], { 
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
  })
}
