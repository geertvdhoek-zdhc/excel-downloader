<template>
  <div class="mt-6">
    <div class="mb-4">
      <label class="label">
        <span class="label-text">Enter file number for download:</span>
      </label>
      <input
        v-model="localFilename"
        type="text"
        class="input input-bordered w-full max-w-xs"
        placeholder="File number"
        @input="handleFilenameInput"
      />
    </div>

    <div v-if="localFilename" class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
      <button
        class="btn btn-primary"
        @click="downloadCsv"
        :disabled="!localFilename"
      >
        Download as CSV (with BOM)
      </button>
      <button
        class="btn btn-secondary"
        @click="downloadExcel"
        :disabled="!localFilename"
      >
        Download as Excel
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { saveAs } from 'file-saver'
import { addBomToCsv, convertToCsv } from '../utils/csvUtils'
import { useExcelGenerator } from '../composables/useExcelGenerator'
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

function handleFilenameInput() {
  emit('filename-changed', localFilename.value)
}

function downloadCsv() {
  const csvContent = convertToCsv([
    props.data.headers,
    ...props.data.rows.map(row => row.map(cell => cell ?? ''))
  ])
  const csvWithBom = addBomToCsv(csvContent)
  const blob = new Blob([csvWithBom], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `${localFilename.value}.csv`)
}

async function downloadExcel() {
  try {
    const blob = await generateExcel(props.data)
    saveAs(blob, `${localFilename.value}.xlsx`)
  } catch (error) {
    alert(`Error generating Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}
</script>

