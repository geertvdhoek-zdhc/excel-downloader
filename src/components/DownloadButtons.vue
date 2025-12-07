<template>
  <div class="card bg-white border border-gray-200 shadow-md">
    <div class="card-body">
      <h2 class="card-title text-2xl mb-4 text-gray-900">Download Processed File</h2>
      <div class="form-control mb-4">
        <label class="label">
          <span class="label-text font-medium text-gray-900">Enter file number for download:</span>
        </label>
        <input
          v-model="localFilename"
          type="text"
          class="input input-bordered w-full max-w-md bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          placeholder="File number"
          @input="handleFilenameInput"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          class="btn bg-blue-600 hover:bg-blue-700 text-white border-none shadow-md hover:shadow-lg disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
          @click="downloadCsv"
          :disabled="!localFilename || localFilename.trim() === ''"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download as CSV (with BOM)
        </button>
        <button
          class="btn bg-green-600 hover:bg-green-700 text-white border-none shadow-md hover:shadow-lg disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
          @click="downloadExcel"
          :disabled="!localFilename || localFilename.trim() === ''"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download as Excel
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { saveAs } from 'file-saver'
import { addBomToCsv, convertToCsv } from '../utils/csvUtils'
import { useExcelGenerator } from '../composables/useExcelGenerator'
import { useSettings } from '../composables/useSettings'
import type { ProcessedData } from '../types'

const props = defineProps<{
  data: ProcessedData
  filename: string
}>()

const emit = defineEmits<{
  (e: 'filename-changed', filename: string): void
}>()

const localFilename = ref(props.filename)
const { generateExcel } = useExcelGenerator()
const { settings, addHistoryEntry } = useSettings()

function handleFilenameInput() {
  emit('filename-changed', localFilename.value)
}

function downloadCsv() {
  const csvContent = convertToCsv([
    props.data.headers,
    ...props.data.rows.map(row => row.map(cell => cell ?? ''))
  ], settings.csvDelimiter)
  const csvWithBom = addBomToCsv(csvContent)
  const blob = new Blob([csvWithBom], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `${localFilename.value}.csv`)
  
  // Add to history
  addHistoryEntry({
    filename: localFilename.value,
    rowCount: props.data.rows.length,
    settings: { ...settings }
  })
}

async function downloadExcel() {
  try {
    const blob = await generateExcel(props.data)
    saveAs(blob, `${localFilename.value}.xlsx`)
    
    // Add to history
    addHistoryEntry({
      filename: localFilename.value,
      rowCount: props.data.rows.length,
      settings: { ...settings }
    })
  } catch (error) {
    alert(`Error generating Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}
</script>

