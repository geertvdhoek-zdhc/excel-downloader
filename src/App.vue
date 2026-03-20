<template>
  <div class="min-h-screen bg-white">
    <div class="container mx-auto px-4 py-8 max-w-7xl">
      <div class="mb-8 flex justify-between items-start">
        <div>
          <div class="flex items-baseline gap-3">
            <h1 class="text-4xl font-bold mb-2 text-gray-900">CSV File Processor</h1>
            <span class="text-sm font-medium text-gray-500">v{{ version }}</span>
          </div>
          <p class="text-gray-700">Process CSV files with encoding and validation</p>
        </div>
        <button
          class="btn btn-outline border-gray-300 text-gray-700 hover:bg-gray-50"
          @click="openSettings"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Settings
        </button>
      </div>
      
      <div class="space-y-6">
        <div class="card bg-white border border-gray-200 shadow-md">
          <div class="card-body">
            <h2 class="card-title text-2xl mb-2 text-gray-900">Upload File</h2>
            <p class="text-sm text-gray-700 mb-4">Upload or Drag & Drop your CSV file</p>
            <FileUploader @file-uploaded="handleFileUploaded" />
          </div>
        </div>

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
    </div>

    <SettingsModal
      ref="settingsModal"
      :column-headers="previewData?.headers || []"
      @close="handleSettingsClose"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

declare const __APP_VERSION__: string
const version = __APP_VERSION__
import FileUploader from './components/FileUploader.vue'
import DataPreview from './components/DataPreview.vue'
import DataEditor from './components/DataEditor.vue'
import DownloadButtons from './components/DownloadButtons.vue'
import SettingsModal from './components/SettingsModal.vue'
import type { ProcessedData } from './types'

const previewData = ref<ProcessedData | null>(null)
const processedData = ref<ProcessedData | null>(null)
const editedData = ref<ProcessedData | null>(null)
const filename = ref('')
const settingsModal = ref<InstanceType<typeof SettingsModal> | null>(null)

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

function openSettings() {
  settingsModal.value?.openModal()
}

function handleSettingsClose() {
  // Settings modal closed
}
</script>

