<template>
  <dialog ref="modal" class="modal">
    <div class="modal-box w-11/12 max-w-4xl bg-white">
      <div class="flex justify-between items-center mb-6">
        <h3 class="font-bold text-2xl text-gray-900">Settings</h3>
        <button class="btn btn-sm btn-circle bg-gray-100 hover:bg-gray-200 text-gray-700 border-none" @click="closeModal">
          ✕
        </button>
      </div>

      <div class="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
        <!-- Dropdown Options -->
        <div class="card bg-gray-50 border border-gray-200">
          <div class="card-body p-6">
            <h4 class="font-semibold text-lg text-gray-900 mb-4">Dropdown Options (Column E)</h4>
            <p class="text-sm text-gray-600 mb-4">Customize the options for the dropdown field. Drag to reorder.</p>
            
            <div class="space-y-3">
            <div
              v-for="(_option, index) in localDropdownOptions"
              :key="index"
              class="flex items-center gap-3 p-3 bg-white border border-gray-300 rounded-lg"
            >
                <button
                  class="btn btn-sm btn-ghost text-gray-500 hover:text-gray-700 cursor-move"
                  @mousedown="startDrag(index, $event)"
                >
                  ☰
                </button>
                <input
                  v-model="localDropdownOptions[index]"
                  type="text"
                  class="input input-bordered flex-1 bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="Option text"
                  @blur="updateOptions"
                />
                <button
                  class="btn btn-sm btn-error text-white"
                  @click="removeOption(index)"
                  :disabled="localDropdownOptions.length <= 1"
                >
                  Remove
                </button>
              </div>
            </div>
            
            <button
              class="btn btn-outline btn-primary mt-4 w-full border-blue-500 text-blue-600 hover:bg-blue-50"
              @click="addOption"
            >
              + Add Option
            </button>
          </div>
        </div>

        <!-- Column Visibility -->
        <div class="card bg-gray-50 border border-gray-200">
          <div class="card-body p-6">
            <h4 class="font-semibold text-lg text-gray-900 mb-4">Column Visibility</h4>
            <p class="text-sm text-gray-600 mb-4">Show or hide columns in the processed data table.</p>
            
            <div class="space-y-2">
              <div
                v-for="(header, index) in columnHeaders"
                :key="index"
                class="flex items-center justify-between p-3 bg-white border border-gray-300 rounded-lg"
              >
                <div class="flex items-center gap-3">
                  <span class="font-medium text-gray-900">Column {{ index + 1 }}:</span>
                  <span class="text-gray-700">{{ header }}</span>
                  <span
                    v-if="settings.fixedColumns.includes(index)"
                    class="badge badge-info badge-sm bg-blue-100 text-blue-800 border-blue-300"
                  >
                    Fixed
                  </span>
                </div>
                <input
                  type="checkbox"
                  class="toggle toggle-primary"
                  :checked="isColumnVisible(index)"
                  :disabled="settings.fixedColumns.includes(index)"
                  @change="toggleColumn(index, ($event.target as HTMLInputElement).checked)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Default Column Width -->
        <div class="card bg-gray-50 border border-gray-200">
          <div class="card-body p-6">
            <h4 class="font-semibold text-lg text-gray-900 mb-4">Default Column Width</h4>
            <div class="flex items-center gap-4">
              <label class="label-text text-gray-700 font-medium">Width (px):</label>
              <input
                v-model.number="localDefaultColumnWidth"
                type="number"
                min="50"
                max="500"
                step="10"
                class="input input-bordered w-32 bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                @blur="updateColumnWidth"
              />
              <span class="text-sm text-gray-600">Default width for table columns</span>
            </div>
          </div>
        </div>

        <!-- CSV Delimiter -->
        <div class="card bg-gray-50 border border-gray-200">
          <div class="card-body p-6">
            <h4 class="font-semibold text-lg text-gray-900 mb-4">CSV Delimiter</h4>
            <div class="flex items-center gap-4">
              <label class="label-text text-gray-700 font-medium">Delimiter:</label>
              <select
                v-model="localCsvDelimiter"
                class="select select-bordered w-32 bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                @change="updateDelimiter"
              >
                <option value=";">Semicolon (;)</option>
                <option value=",">Comma (,)</option>
                <option value="\t">Tab</option>
                <option value="|">Pipe (|)</option>
              </select>
              <span class="text-sm text-gray-600">Character used to separate CSV columns</span>
            </div>
          </div>
        </div>

        <!-- Auto Filter Empty Rows -->
        <div class="card bg-gray-50 border border-gray-200">
          <div class="card-body p-6">
            <h4 class="font-semibold text-lg text-gray-900 mb-4">Auto Filter Empty Rows</h4>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-gray-700 font-medium">Automatically remove rows with empty column C</p>
                <p class="text-sm text-gray-600 mt-1">When enabled, rows with empty values in column C are automatically filtered out</p>
              </div>
              <input
                type="checkbox"
                class="toggle toggle-primary"
                :checked="localAutoFilterEmptyRows"
                @change="updateAutoFilter(($event.target as HTMLInputElement).checked)"
              />
            </div>
          </div>
        </div>

        <!-- Default Filename Pattern -->
        <div class="card bg-gray-50 border border-gray-200">
          <div class="card-body p-6">
            <h4 class="font-semibold text-lg text-gray-900 mb-4">Default Filename Pattern</h4>
            <div class="space-y-2">
              <input
                v-model="localDefaultFilenamePattern"
                type="text"
                class="input input-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                placeholder="e.g., file_{date} or document_{number}"
                @blur="updateFilenamePattern"
              />
              <p class="text-sm text-gray-600">Optional pattern for default filename. Use {date} for current date, {number} for file number.</p>
            </div>
          </div>
        </div>

        <!-- History -->
        <div class="card bg-gray-50 border border-gray-200">
          <div class="card-body p-6">
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-semibold text-lg text-gray-900">History</h4>
              <button
                class="btn btn-sm btn-error text-white"
                @click="clearHistory"
                :disabled="history.length === 0"
              >
                Clear History
              </button>
            </div>
            <p class="text-sm text-gray-600 mb-4">Recent file processing history (last 50 entries)</p>
            
            <div v-if="history.length === 0" class="text-center py-8 text-gray-500">
              No history yet
            </div>
            
            <div v-else class="space-y-2 max-h-64 overflow-y-auto">
              <div
                v-for="(entry, index) in history.slice().reverse()"
                :key="index"
                class="p-3 bg-white border border-gray-300 rounded-lg"
              >
                <div class="flex justify-between items-start">
                  <div>
                    <p class="font-medium text-gray-900">{{ entry.filename }}</p>
                    <p class="text-sm text-gray-600">{{ formatDate(entry.timestamp) }}</p>
                    <p class="text-xs text-gray-500 mt-1">{{ entry.rowCount }} rows processed</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-action mt-6">
        <button class="btn btn-outline border-gray-300 text-gray-700 hover:bg-gray-50" @click="resetSettings">
          Reset to Defaults
        </button>
        <button class="btn btn-primary bg-blue-600 hover:bg-blue-700 text-white border-none" @click="closeModal">
          Close
        </button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button @click="closeModal">close</button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useSettings } from '../composables/useSettings'

const props = defineProps<{
  columnHeaders: string[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const modal = ref<HTMLDialogElement | null>(null)
const { settings, history, updateDropdownOptions, updateColumnVisibility, updateDefaultColumnWidth, updateCsvDelimiter, updateAutoFilterEmptyRows, updateDefaultFilenamePattern, resetSettings: resetSettingsStore } = useSettings()

const localDropdownOptions = ref<string[]>([...settings.dropdownOptions])
const localDefaultColumnWidth = ref(settings.defaultColumnWidth)
const localCsvDelimiter = ref(settings.csvDelimiter)
const localAutoFilterEmptyRows = ref(settings.autoFilterEmptyRows)
const localDefaultFilenamePattern = ref(settings.defaultFilenamePattern)

let draggedIndex: number | null = null

onMounted(() => {
  syncLocalSettings()
})

function syncLocalSettings() {
  localDropdownOptions.value = [...settings.dropdownOptions]
  localDefaultColumnWidth.value = settings.defaultColumnWidth
  localCsvDelimiter.value = settings.csvDelimiter
  localAutoFilterEmptyRows.value = settings.autoFilterEmptyRows
  localDefaultFilenamePattern.value = settings.defaultFilenamePattern
}

function openModal() {
  syncLocalSettings()
  modal.value?.showModal()
}

function closeModal() {
  modal.value?.close()
  emit('close')
}

function addOption() {
  localDropdownOptions.value.push('New Option')
  updateOptions()
}

function removeOption(index: number) {
  if (localDropdownOptions.value.length > 1) {
    localDropdownOptions.value.splice(index, 1)
    updateOptions()
  }
}

function updateOptions() {
  updateDropdownOptions([...localDropdownOptions.value])
}

function startDrag(index: number, event: MouseEvent) {
  draggedIndex = index
  const element = event.currentTarget as HTMLElement
  const row = element.closest('.flex.items-center') as HTMLElement | null
  
  if (!row) return
  
  row.style.opacity = '0.5'
  
  const handleMouseMove = (e: MouseEvent) => {
    if (draggedIndex === null) return
    
    const rows = Array.from(document.querySelectorAll('.space-y-3 > div'))
    const currentRow = rows[draggedIndex] as HTMLElement
    const nextRow = rows.find((r, i) => {
      const rect = r.getBoundingClientRect()
      return i !== draggedIndex && e.clientY >= rect.top && e.clientY <= rect.bottom
    }) as HTMLElement | undefined
    
    if (nextRow && currentRow) {
      const nextIndex = rows.indexOf(nextRow)
      if (nextIndex !== draggedIndex) {
        const item = localDropdownOptions.value[draggedIndex]
        localDropdownOptions.value.splice(draggedIndex, 1)
        localDropdownOptions.value.splice(nextIndex, 0, item)
        draggedIndex = nextIndex
        updateOptions()
      }
    }
  }
  
  const handleMouseUp = () => {
    if (row) {
      const rowElement = row as HTMLElement
      rowElement.style.opacity = '1'
    }
    draggedIndex = null
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }
  
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

function isColumnVisible(index: number): boolean {
  if (settings.fixedColumns.includes(index)) {
    return true
  }
  return settings.visibleColumns[index] !== false
}

function toggleColumn(index: number, visible: boolean) {
  updateColumnVisibility(index, visible)
}

function updateColumnWidth() {
  updateDefaultColumnWidth(localDefaultColumnWidth.value)
}

function updateDelimiter() {
  updateCsvDelimiter(localCsvDelimiter.value)
}

function updateAutoFilter(enabled: boolean) {
  updateAutoFilterEmptyRows(enabled)
}

function updateFilenamePattern() {
  updateDefaultFilenamePattern(localDefaultFilenamePattern.value)
}

function resetSettings() {
  if (confirm('Are you sure you want to reset all settings to defaults?')) {
    resetSettingsStore()
    syncLocalSettings()
  }
}

function clearHistory() {
  if (confirm('Are you sure you want to clear all history?')) {
    history.value.splice(0)
    const Cookies = require('js-cookie')
    Cookies.remove('csv-processor-history')
  }
}

function formatDate(timestamp: string): string {
  const date = new Date(timestamp)
  return date.toLocaleString()
}

defineExpose({
  openModal
})
</script>

