<template>
  <div class="container mx-auto p-4">
    <h1 class="text-3xl font-bold mb-4">CSV File Processor</h1>
    
    <div class="upload-container mb-4">
      <h3 class="text-xl font-semibold mb-2">Upload or Drag & Drop your CSV file</h3>
      <p class="text-gray-600">File will be processed with specific encoding and validation.</p>
    </div>

    <FileUploader @file-uploaded="handleFileUploaded" />

    <DataPreview v-if="previewData" :data="previewData" />

    <DataEditor 
      v-if="processedData" 
      :data="processedData"
      @data-updated="handleDataUpdated"
    />

    <DownloadButtons 
      v-if="editedData"
      :data="editedData"
      :filename="filename"
      @filename-changed="handleFilenameChanged"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import FileUploader from './components/FileUploader.vue'
import DataPreview from './components/DataPreview.vue'
import DataEditor from './components/DataEditor.vue'
import DownloadButtons from './components/DownloadButtons.vue'
import type { ProcessedData } from './types'

const previewData = ref<ProcessedData | null>(null)
const processedData = ref<ProcessedData | null>(null)
const editedData = ref<ProcessedData | null>(null)
const filename = ref('')

function handleFileUploaded(data: ProcessedData) {
  previewData.value = data
  processedData.value = data
  editedData.value = data
}

function handleDataUpdated(data: ProcessedData) {
  editedData.value = data
}

function handleFilenameChanged(newFilename: string) {
  filename.value = newFilename
}
</script>

