<template>
  <div
    class="file-uploader"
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
    <div class="cursor-pointer">
      <p class="text-lg mb-2">Click to select or drag and drop CSV file</p>
      <p class="text-sm text-gray-500">CSV files only</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCsvProcessor } from '../composables/useCsvProcessor'
import type { ProcessedData } from '../types'

const emit = defineEmits<{
  (e: 'file-uploaded', data: ProcessedData): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const { processFile } = useCsvProcessor()

function triggerFileInput() {
  fileInput.value?.click()
}

async function handleFile(file: File) {
  try {
    const data = await processFile(file)
    emit('file-uploaded', data)
  } catch (error) {
    alert(`Error processing file: ${error instanceof Error ? error.message : 'Unknown error'}`)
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

