<template>
  <div class="space-y-6">
    <div class="card bg-white border border-gray-200 shadow-md">
      <div class="card-body p-0">
        <div class="collapse collapse-arrow">
          <input type="checkbox" :checked="isEditExpanded" @change="isEditExpanded = ($event.target as HTMLInputElement).checked" />
          <div class="collapse-title text-xl font-semibold text-gray-900 px-6 py-4">
            Edit Column E Values
          </div>
          <div class="collapse-content px-6 pb-6">
            <p class="mb-4 text-gray-700">Select values for Column E entries:</p>
            <div class="space-y-2 max-h-96 overflow-y-auto">
              <div v-for="(_row, rowIndex) in data.rows" :key="rowIndex" class="flex items-center gap-4 mb-2">
                <label class="w-24 text-sm font-medium text-gray-900">Row {{ rowIndex + 1 }}:</label>
                <select
                  v-model="columnEValues[rowIndex]"
                  class="select select-bordered w-full max-w-xs bg-white border-gray-300 text-gray-900"
                  @change="handleColumnEChange(rowIndex, $event)"
                >
                  <option
                    v-for="opt in getOptionsForRow(rowIndex)"
                    :key="opt"
                    :value="opt"
                    :selected="opt === columnEValues[rowIndex]"
                  >
                    {{ opt }}{{ opt !== validOptions.find(o => o === opt) ? ' (⚠️ Please update)' : '' }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card bg-white border border-gray-200 shadow-md">
      <div class="card-body p-0">
        <div class="collapse collapse-arrow">
          <input type="checkbox" :checked="isProcessedExpanded" @change="isProcessedExpanded = ($event.target as HTMLInputElement).checked" />
          <div class="collapse-title text-xl font-semibold text-gray-900 px-6 py-4">
            Processed Data
          </div>
          <div class="collapse-content px-6 pb-6">
            <div class="flex justify-between items-center mb-4">
              <div class="flex gap-2 items-center">
                <label class="label-text text-sm font-medium text-gray-700">Column Width:</label>
                <input
                  v-model.number="columnWidth"
                  type="number"
                  min="50"
                  max="500"
                  step="10"
                  class="input input-bordered input-sm w-24 bg-white border-gray-300 text-gray-900"
                  @input="updateColumnWidth"
                />
                <span class="text-sm text-gray-700">px</span>
              </div>
            </div>
            <div class="overflow-x-auto">
              <div class="processed-table-container">
                <table class="processed-table" :style="{ '--column-width': columnWidth + 'px' }">
                  <thead>
                    <tr>
                      <th v-for="(header, index) in data.headers" :key="index" class="font-bold">
                        {{ header }}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, rowIndex) in data.rows" :key="rowIndex">
                      <td
                        v-for="(cell, cellIndex) in row"
                        :key="cellIndex"
                        :class="{ 'column-e': cellIndex === 4 }"
                      >
                        {{ cell ?? '' }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import type { ProcessedData } from '../types'
import { useSettings } from '../composables/useSettings'

const props = defineProps<{
  data: ProcessedData
}>()

const emit = defineEmits<{
  (e: 'data-updated', data: ProcessedData): void
}>()

const { settings } = useSettings()
const validOptions = computed(() => settings.dropdownOptions)
const columnEValues = ref<Record<number, string>>({})
const columnWidth = ref(settings.defaultColumnWidth)
const isEditExpanded = ref(false)
const isProcessedExpanded = ref(false)

onMounted(() => {
  initializeColumnEValues()
})

watch(() => props.data, () => {
  initializeColumnEValues()
}, { deep: true })

watch(() => settings.defaultColumnWidth, (newWidth) => {
  columnWidth.value = newWidth
})

function initializeColumnEValues() {
  columnEValues.value = {}
  props.data.rows.forEach((row, index) => {
    const value = row[4] as string | null
    if (value && validOptions.value.includes(value)) {
      columnEValues.value[index] = value
    } else if (value) {
      // Invalid value, will show as first option with warning
      columnEValues.value[index] = value
    } else {
      columnEValues.value[index] = validOptions.value[0]
    }
  })
}

function getOptionsForRow(rowIndex: number): string[] {
  const currentValue = props.data.rows[rowIndex][4] as string | null
  if (currentValue && !validOptions.value.includes(currentValue)) {
    return [currentValue, ...validOptions.value]
  }
  return validOptions.value
}

function handleColumnEChange(rowIndex: number, event: Event) {
  const select = event.target as HTMLSelectElement
  const newValue = select.value
  
  // Update the data
  const updatedRows = props.data.rows.map((row, index) => {
    if (index === rowIndex) {
      const newRow = [...row]
      newRow[4] = newValue
      return newRow
    }
    return row
  })
  
  const updatedData: ProcessedData = {
    ...props.data,
    rows: updatedRows
  }
  
  emit('data-updated', updatedData)
}

function updateColumnWidth() {
  // Width is updated via CSS variable
}
</script>

<style scoped>
.processed-table-container {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}

.processed-table {
  width: 100%;
  table-layout: fixed;
  word-wrap: break-word;
  border-collapse: collapse;
}

.processed-table thead {
  position: sticky;
  top: 0;
  background-color: #f9fafb;
  z-index: 10;
}

.processed-table th {
  min-width: var(--column-width, 150px);
  width: var(--column-width, 150px);
  max-width: var(--column-width, 150px);
  padding: 0.75rem;
  text-align: left;
  border-bottom: 2px solid #d1d5db;
  background-color: #f9fafb;
  font-weight: 600;
  color: #111827;
}

.processed-table td {
  min-width: var(--column-width, 150px);
  width: var(--column-width, 150px);
  max-width: var(--column-width, 150px);
  padding: 0.75rem;
  border-bottom: 1px solid #e5e7eb;
  white-space: normal;
  word-wrap: break-word;
  overflow-wrap: break-word;
  color: #374151;
}

.processed-table tbody tr:hover {
  background-color: #f3f4f6;
}

.processed-table tbody tr:nth-child(even) {
  background-color: #f9fafb;
}
</style>
