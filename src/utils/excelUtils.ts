import ExcelJS from 'exceljs'
import { processColumn4 } from './csvUtils'
import { useSettings } from '../composables/useSettings'

export async function convertToExcel(data: (string | null)[][], headers: string[]): Promise<Blob> {
  const { settings } = useSettings()
  // Create a new workbook
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Sheet1')
  
  // Add version row (row 1)
  const versionRow = worksheet.addRow(['Version: v2.03', ''])
  versionRow.getCell(1).font = { bold: true, size: 11 }
  versionRow.getCell(1).alignment = { vertical: 'middle' }
  versionRow.getCell(2).font = { size: 11 }
  
  // Add date/time row (row 2) with completion summary
  const now = new Date()
  const dateTimeString = `Download Date/Time: ${now.toLocaleString()}`
  const dateRow = worksheet.addRow([dateTimeString, '', '', '', '', '', ''])
  dateRow.getCell(1).font = { size: 11 }
  dateRow.getCell(1).alignment = { vertical: 'middle' }
  
  // Merge A1:A2 and B1:B2
  worksheet.mergeCells(1, 1, 2, 1) // A1:A2
  worksheet.mergeCells(1, 2, 2, 2) // B1:B2
  
  // Add completion summary formulas in columns F and G (row 2)
  // We'll set up formulas that calculate completion dynamically
  const summaryCellF = dateRow.getCell(6) // Column F
  const summaryCellG = dateRow.getCell(7) // Column G
  summaryCellF.font = { bold: true, size: 11 }
  summaryCellG.font = { bold: true, size: 11 }
  summaryCellF.alignment = { vertical: 'middle', horizontal: 'center' }
  summaryCellG.alignment = { vertical: 'middle', horizontal: 'center' }
  
  // Empty row for spacing (row 3)
  worksheet.addRow([])
  
  // Prepare headers with question number column
  const headersWithQuestionNumber = ['#', ...headers]
  
  // Write headers (row 4)
  worksheet.addRow(headersWithQuestionNumber)
  
  // Style headers (bold, wrap text, white background, borders)
  const headerRow = worksheet.getRow(4)
  headerRow.font = { bold: true, size: 11 }
  headerRow.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' }
  
  // Add guidance/explanation row (row 5)
  const guidanceText = 'Guidance: Complete the dropdown in column E (Accept review) and provide comments in column F (Shared comm) when required. Cells highlighted in yellow are editable.'
  const guidanceRow = worksheet.addRow([guidanceText, '', '', '', '', '', ''])
  guidanceRow.getCell(1).font = { italic: true, size: 10, color: { argb: 'FF666666' } }
  guidanceRow.getCell(1).alignment = { wrapText: true, vertical: 'top' }
  // Merge cells for guidance text
  worksheet.mergeCells(5, 1, 5, headersWithQuestionNumber.length)
  guidanceRow.height = 40 // Sufficient height for guidance text
  
  // Style header cells with borders and white background
  headersWithQuestionNumber.forEach((_, colIndex) => {
    const cell = headerRow.getCell(colIndex + 1)
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' }
    }
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    }
  })
  
  // Calculate data range for formulas
  const firstDataRow = 6 // Data starts at row 6 (after version, date, empty, header, guidance)
  const lastDataRow = firstDataRow + data.length - 1
  const columnEIndex = 6 // Column E is column 6 (1-based)
  const columnFIndex = 7 // Column F is column 7 (1-based)
  
  // Write data with processed column 4 and question numbers
  data.forEach((row, rowIndex) => {
    const processedRow = [...row]
    // Process column 4 (index 3) to add line breaks
    if (processedRow[3] !== null && processedRow[3] !== undefined) {
      processedRow[3] = processColumn4(processedRow[3] as string) as string
    }
    
    // Add question number as first column (rowIndex + 1)
    const rowWithQuestionNumber = [rowIndex + 1, ...processedRow]
    
    // Data rows start at row 6 (after version, date, empty, header, guidance)
    const dataRow = worksheet.addRow(rowWithQuestionNumber)
    dataRow.alignment = { wrapText: true, vertical: 'top' }
    // Remove fixed height - let it auto-size based on content
    
    // Style all cells in the row with white background and borders
    // But we'll set borders for editable cells separately after
    rowWithQuestionNumber.forEach((_, colIndex) => {
      const cell = dataRow.getCell(colIndex + 1)
      const colNum = colIndex + 1
      
      // Skip editable cells (columns 6 and 7) - they'll be styled separately
      if (colNum !== 6 && colNum !== 7) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFFFFF' }
        }
        // Set default thin black borders
        cell.border = {
          top: { style: 'thin', color: { argb: 'FF000000' } },
          left: { style: 'thin', color: { argb: 'FF000000' } },
          bottom: { style: 'thin', color: { argb: 'FF000000' } },
          right: { style: 'thin', color: { argb: 'FF000000' } }
        }
        cell.font = { size: 11 }
      }
    })
    
    // Style question number column (column 1) - center aligned
    const questionNumberCell = dataRow.getCell(1)
    questionNumberCell.alignment = { horizontal: 'center', vertical: 'middle' }
    questionNumberCell.font = { bold: true, size: 11 }
    
    // Apply italic and gray styling to column E (index 4, but now index 5 because of question number column)
    const columnECell = dataRow.getCell(6) // Column E is now column 6 (1-based)
    columnECell.font = { italic: true, color: { argb: 'FF808080' }, size: 11 }
    columnECell.alignment = { wrapText: true, vertical: 'top' }
    
    // Highlight editable cells (column E - dropdown, column F - comment) with light yellow background
    // Column E (index 5, 1-based = 6)
    const editableCellE = dataRow.getCell(6)
    
    // Check if column E is completed (has a value from valid options)
    const columnEValue = processedRow[4] as string | null
    const isColumnECompleted = columnEValue && settings.dropdownOptions.includes(columnEValue)
    
    // Set fill and border together for column E
    editableCellE.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFF99' } // Light yellow
    }
    
    // Apply conditional border formatting
    if (isColumnECompleted) {
      // Green border when completed
      editableCellE.border = {
        top: { style: 'thick', color: { argb: 'FF00AA00' } },
        left: { style: 'thick', color: { argb: 'FF00AA00' } },
        bottom: { style: 'thick', color: { argb: 'FF00AA00' } },
        right: { style: 'thick', color: { argb: 'FF00AA00' } }
      }
    } else {
      // Red border when not completed
      editableCellE.border = {
        top: { style: 'thick', color: { argb: 'FFAA0000' } },
        left: { style: 'thick', color: { argb: 'FFAA0000' } },
        bottom: { style: 'thick', color: { argb: 'FFAA0000' } },
        right: { style: 'thick', color: { argb: 'FFAA0000' } }
      }
    }
    editableCellE.font = { italic: true, color: { argb: 'FF808080' }, size: 11 }
    editableCellE.alignment = { wrapText: true, vertical: 'top' }
    
    // Column F (index 5, 1-based = 7) - comment field
    if (rowWithQuestionNumber.length >= 7) {
      const editableCellF = dataRow.getCell(7)
      
      // Check if column F is completed (has a value)
      const columnFValue = processedRow[5] as string | null
      const isColumnFCompleted = columnFValue && columnFValue.trim() !== ''
      
      // Set fill and border together for column F
      editableCellF.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFFF99' } // Light yellow
      }
      
      // Apply conditional border formatting
      if (isColumnFCompleted) {
        // Green border when completed
        editableCellF.border = {
          top: { style: 'thick', color: { argb: 'FF00AA00' } },
          left: { style: 'thick', color: { argb: 'FF00AA00' } },
          bottom: { style: 'thick', color: { argb: 'FF00AA00' } },
          right: { style: 'thick', color: { argb: 'FF00AA00' } }
        }
      } else {
        // Red border when not completed
        editableCellF.border = {
          top: { style: 'thick', color: { argb: 'FFAA0000' } },
          left: { style: 'thick', color: { argb: 'FFAA0000' } },
          bottom: { style: 'thick', color: { argb: 'FFAA0000' } },
          right: { style: 'thick', color: { argb: 'FFAA0000' } }
        }
      }
      editableCellF.font = { size: 11 }
      editableCellF.alignment = { wrapText: true, vertical: 'top' }
    }
  })
  
  // Set completion summary formulas in row 2, columns F and G
  // Formula to count non-empty cells in column E (dropdown) - Column F in Excel
  // Note: Column E in data is column F in Excel (after question number column)
  const formulaE = `"Column E: "&COUNTIF(F${firstDataRow}:F${lastDataRow},"<>")&"/"&COUNTA(F${firstDataRow}:F${lastDataRow})&" ("&ROUND(COUNTIF(F${firstDataRow}:F${lastDataRow},"<>")/COUNTA(F${firstDataRow}:F${lastDataRow})*100,0)&"%)"`
  summaryCellF.value = { formula: formulaE }
  summaryCellF.numFmt = '@' // Text format to display formula result as text
  
  // Formula to count non-empty cells in column F (comment) - Column G in Excel
  // Note: Column F in data is column G in Excel (after question number column)
  const formulaF = `"Column F: "&COUNTIF(G${firstDataRow}:G${lastDataRow},"<>")&"/"&COUNTA(G${firstDataRow}:G${lastDataRow})&" ("&ROUND(COUNTIF(G${firstDataRow}:G${lastDataRow},"<>")/COUNTA(G${firstDataRow}:G${lastDataRow})*100,0)&"%)"`
  summaryCellG.value = { formula: formulaF }
  summaryCellG.numFmt = '@' // Text format to display formula result as text
  
  // Color code the summary cells (initial colors, formulas will update dynamically)
  summaryCellF.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4B5' } } // Light yellow
  summaryCellG.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4B5' } } // Light yellow
  
  // Add conditional formatting rules using Excel's conditional formatting
  // Note: ExcelJS doesn't directly support conditional formatting, so we'll use a workaround
  // We'll add formulas that will be evaluated by Excel to show colors
  // For now, we'll set initial colors based on current state
  // The formulas will update dynamically when cells are edited in Excel
  
  // Set column widths
  // Question number column (narrow)
  worksheet.getColumn(1).width = 8
  
  // Other columns (approximately 30 characters)
  headersWithQuestionNumber.forEach((_, index) => {
    if (index > 0) { // Skip question number column
      worksheet.getColumn(index + 1).width = 30
    }
  })
  
  // Add data validation for column E (now column 6 because of question number column)
  const validOptions = settings.dropdownOptions
  
  // Add data validation for column E (dropdown)
  if (data.length > 0 && headers.length >= 5) {
    // Apply to all data rows (starting from row 6, since rows 1-5 are header/metadata/guidance)
    for (let row = firstDataRow; row <= lastDataRow; row++) {
      const cell = worksheet.getCell(row, columnEIndex)
      cell.dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`"${validOptions.join(',')}"`]
      }
      
      // Add conditional formatting using a formula approach
      // We'll use Excel's conditional formatting feature by adding a formula
      // that checks if the cell is empty and applies formatting
      // Note: ExcelJS doesn't support conditional formatting directly, but we can
      // use cell formulas with IF statements to create visual indicators
      // For now, we'll rely on the border colors we set above
    }
  }
  
  // Add validation for column F (now column 7) to make it mandatory
  if (headers.length >= 6 && data.length > 0) {
    for (let row = firstDataRow; row <= lastDataRow; row++) {
      const cell = worksheet.getCell(row, columnFIndex)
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
  
  // Note: ExcelJS doesn't support dynamic conditional formatting for borders.
  // The borders are set based on initial values. For true conditional formatting
  // that updates when cells change, users would need to add conditional formatting
  // rules in Excel manually, or we could use VBA macros (not supported by ExcelJS).
  // The initial border colors are set correctly based on current cell values.
  
  // Set white background for all cells outside the table area
  // This ensures the entire sheet has white background except the table
  const maxRow = data.length + 5 // +5 because of version, date, empty, header, guidance rows
  const maxCol = headersWithQuestionNumber.length
  
  // Set default fill for entire worksheet
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber < 4 || rowNumber > maxRow) {
      // Rows outside table area
      row.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFFFFF' }
        }
      })
    }
  })
  
  // Set column borders to white for columns beyond the table
  for (let col = maxCol + 1; col <= 20; col++) {
    const column = worksheet.getColumn(col)
    column.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFFFFF' }
      }
    })
  }
  
  // Generate Excel file buffer
  const buffer = await workbook.xlsx.writeBuffer()
  
  return new Blob([buffer], { 
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
  })
}
