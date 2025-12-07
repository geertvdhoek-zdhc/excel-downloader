import { ref, reactive, watch } from 'vue'
import Cookies from 'js-cookie'

export interface AppSettings {
  dropdownOptions: string[]
  visibleColumns: Record<number, boolean>
  fixedColumns: number[] // Column indices that cannot be removed
  defaultColumnWidth: number
  csvDelimiter: string
  autoFilterEmptyRows: boolean
  defaultFilenamePattern: string
}

export interface HistoryEntry {
  timestamp: string
  filename: string
  rowCount: number
  settings: AppSettings
}

const defaultSettings: AppSettings = {
  dropdownOptions: ['Yes', 'N/A only onsite check', 'No'],
  visibleColumns: {},
  fixedColumns: [0, 1, 2, 3, 4, 5], // First 6 columns are fixed
  defaultColumnWidth: 150,
  csvDelimiter: ';',
  autoFilterEmptyRows: true,
  defaultFilenamePattern: ''
}

const settings = reactive<AppSettings>({ ...defaultSettings })
const history = ref<HistoryEntry[]>([])

// Load settings from cookies
function loadSettings() {
  const savedSettings = Cookies.get('csv-processor-settings')
  if (savedSettings) {
    try {
      const parsed = JSON.parse(savedSettings)
      Object.assign(settings, { ...defaultSettings, ...parsed })
    } catch (e) {
      console.error('Failed to load settings', e)
    }
  }
  
  // Load history
  const savedHistory = Cookies.get('csv-processor-history')
  if (savedHistory) {
    try {
      history.value = JSON.parse(savedHistory)
    } catch (e) {
      console.error('Failed to load history', e)
    }
  }
}

// Save settings to cookies
function saveSettings() {
  Cookies.set('csv-processor-settings', JSON.stringify(settings), { expires: 365 })
}

// Save history to cookies
function saveHistory() {
  // Keep only last 50 entries
  const limitedHistory = history.value.slice(-50)
  Cookies.set('csv-processor-history', JSON.stringify(limitedHistory), { expires: 365 })
}

// Add history entry
function addHistoryEntry(entry: Omit<HistoryEntry, 'timestamp'>) {
  history.value.push({
    ...entry,
    timestamp: new Date().toISOString()
  })
  saveHistory()
}

// Update dropdown options
function updateDropdownOptions(options: string[]) {
  settings.dropdownOptions = options
  saveSettings()
}

// Update column visibility
function updateColumnVisibility(columnIndex: number, visible: boolean) {
  if (settings.fixedColumns.includes(columnIndex)) {
    return // Cannot hide fixed columns
  }
  settings.visibleColumns[columnIndex] = visible
  saveSettings()
}

// Update default column width
function updateDefaultColumnWidth(width: number) {
  settings.defaultColumnWidth = width
  saveSettings()
}

// Update CSV delimiter
function updateCsvDelimiter(delimiter: string) {
  settings.csvDelimiter = delimiter
  saveSettings()
}

// Update auto filter option
function updateAutoFilterEmptyRows(enabled: boolean) {
  settings.autoFilterEmptyRows = enabled
  saveSettings()
}

// Update default filename pattern
function updateDefaultFilenamePattern(pattern: string) {
  settings.defaultFilenamePattern = pattern
  saveSettings()
}

// Reset to defaults
function resetSettings() {
  Object.assign(settings, { ...defaultSettings })
  saveSettings()
}

// Watch for changes and auto-save
watch(settings, () => {
  saveSettings()
}, { deep: true })

// Initialize
loadSettings()

export function useSettings() {
  return {
    settings,
    history,
    updateDropdownOptions,
    updateColumnVisibility,
    updateDefaultColumnWidth,
    updateCsvDelimiter,
    updateAutoFilterEmptyRows,
    updateDefaultFilenamePattern,
    addHistoryEntry,
    resetSettings,
    loadSettings
  }
}

