<template>
  <div class="preview-area">
    <h2 class="text-2xl font-bold mb-4">File Preview (First 5 rows)</h2>
    <div class="overflow-x-auto">
      <table class="custom-table table table-zebra">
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
    <div v-if="data.originalRowCount !== data.filteredRowCount" class="alert alert-info mt-4">
      <span>Removed {{ data.originalRowCount - data.filteredRowCount }} rows with empty values in column '{{ data.headers[2] }}'</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ProcessedData } from '../types'

const props = defineProps<{
  data: ProcessedData
}>()

const previewRows = computed(() => {
  return props.data.rows.slice(0, 5)
})
</script>

