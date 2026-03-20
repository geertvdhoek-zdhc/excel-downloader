<template>
  <div>
    <div
      class="file-uploader cursor-pointer"
      :class="{ 'drag-active': isDragging }"
      @drop="handleDrop"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
      @click="triggerFileInput"
    >
      <input
        ref="fileInput"
        type="file"
        accept=".csv"
        class="hidden"
        @change="handleFileSelect"
      />
      <div class="flex flex-col items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p class="text-lg font-medium mb-2 text-gray-900">Click to select or drag and drop CSV file</p>
        <p class="text-sm text-gray-600">CSV files only</p>
      </div>
    </div>

    <CsvValidationModal
      ref="validationModal"
      :problematic-count="pendingParseResult?.parseResult.problematicRowIndices.length ?? 0"
      @choose="handleValidationChoice"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCsvProcessor } from '../composables/useCsvProcessor'
import type { ProcessedData } from '../types'
import type { ProcessFileValidationNeeded } from '../composables/useCsvProcessor'
import type { CsvValidationStrategy } from '../utils/csvUtils'
import CsvValidationModal from './CsvValidationModal.vue'

const emit = defineEmits<{
  (e: 'file-uploaded', data: ProcessedData): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const validationModal = ref<InstanceType<typeof CsvValidationModal> | null>(null)
const isDragging = ref(false)
const { processFile, processFileWithStrategy } = useCsvProcessor()

const pendingParseResult = ref<ProcessFileValidationNeeded | null>(null)

function triggerFileInput() {
  fileInput.value?.click()
}

async function handleFile(file: File) {
  try {
    const outcome = await processFile(file)

    if ('needsValidation' in outcome && outcome.needsValidation) {
      pendingParseResult.value = outcome
      validationModal.value?.open()
    } else if ('data' in outcome) {
      emit('file-uploaded', outcome.data)
    }
  } catch (error) {
    alert(`Error processing file: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

function handleValidationChoice(strategy: CsvValidationStrategy) {
  const parse = pendingParseResult.value
  if (!parse) return

  const result = processFileWithStrategy(parse.parseResult, strategy)
  pendingParseResult.value = null

  if (result) {
    emit('file-uploaded', result)
  }
}

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    handleFile(file)
  }
}

function handleDragOver(event: DragEvent) {
  event.preventDefault()
  isDragging.value = true
}

function handleDragLeave() {
  isDragging.value = false
}

function handleDrop(event: DragEvent) {
  event.preventDefault()
  isDragging.value = false
  
  const file = event.dataTransfer?.files[0]
  if (file && file.name.endsWith('.csv')) {
    handleFile(file)
  } else {
    alert('Please drop a CSV file')
  }
}
</script>

