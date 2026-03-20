<template>
  <div>
    <div v-if="data.validationNotice" class="alert bg-amber-50 border border-amber-200 text-amber-900 mb-4">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      <span class="font-medium">{{ data.validationNotice }}</span>
    </div>
    <div class="card bg-white border border-gray-200 shadow-md">
    <div class="card-body p-0">
      <div class="collapse collapse-arrow">
        <input type="checkbox" :checked="isExpanded" @change="isExpanded = ($event.target as HTMLInputElement).checked" />
        <div class="collapse-title text-xl font-semibold text-gray-900 px-6 py-4">
          File Preview (First 5 rows)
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
            <div class="preview-table-container">
              <table class="preview-table" :style="{ '--column-width': columnWidth + 'px' }">
                <thead>
                  <tr>
                    <th v-for="(header, index) in data.headers" :key="index" class="font-bold">
                      {{ header }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, rowIndex) in previewRows" :key="rowIndex">
                    <td v-for="(cell, cellIndex) in row" :key="cellIndex">
                      {{ cell ?? '' }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div v-if="data.originalRowCount !== data.filteredRowCount" class="alert bg-blue-50 border border-blue-200 text-blue-900 mt-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span class="font-medium">Removed {{ data.originalRowCount - data.filteredRowCount }} rows with empty values in column '{{ data.headers[2] }}'</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ProcessedData } from '../types'
import { useSettings } from '../composables/useSettings'

const props = defineProps<{
  data: ProcessedData
}>()

const { settings } = useSettings()
const columnWidth = ref(settings.defaultColumnWidth)
const isExpanded = ref(false)

watch(() => settings.defaultColumnWidth, (newWidth) => {
  columnWidth.value = newWidth
})

const previewRows = computed(() => {
  return props.data.rows.slice(0, 5)
})

function updateColumnWidth() {
  // Width is updated via CSS variable
}
</script>

<style scoped>
.preview-table-container {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}

.preview-table {
  width: 100%;
  table-layout: fixed;
  word-wrap: break-word;
  border-collapse: collapse;
}

.preview-table thead {
  position: sticky;
  top: 0;
  background-color: #f9fafb;
  z-index: 10;
}

.preview-table th {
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

.preview-table td {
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

.preview-table tbody tr:hover {
  background-color: #f3f4f6;
}

.preview-table tbody tr:nth-child(even) {
  background-color: #f9fafb;
}
</style>
