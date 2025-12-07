<template>
  <div class="mt-6">
    <div class="collapse collapse-arrow bg-base-200">
      <input type="checkbox" />
      <div class="collapse-title text-xl font-medium">
        Edit Column E Values
      </div>
      <div class="collapse-content">
        <p class="mb-4">Select values for Column E entries:</p>
        <div class="space-y-2">
            <div v-for="(_row, rowIndex) in data.rows" :key="rowIndex" class="flex items-center gap-4 mb-2">
            <label class="w-24">Row {{ rowIndex + 1 }}:</label>
            <select
              v-model="columnEValues[rowIndex]"
              class="select select-bordered w-full max-w-xs"
              @change="handleColumnEChange(rowIndex, $event)"
            >
              <option
                v-for="option in getOptionsForRow(rowIndex)"
                :key="option"
                :value="option"
                :selected="option === columnEValues[rowIndex]"
              >
                {{ option }}{{ option !== validOptions.find(opt => opt === option) ? ' (⚠️ Please update)' : '' }}
              </option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-6">
      <h2 class="text-2xl font-bold mb-4">Processed Data</h2>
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
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import type { ProcessedData } from '../types'

const props = defineProps<{
  data: ProcessedData
}>()

const emit = defineEmits<{
  (e: 'data-updated', data: ProcessedData): void
}>()

const validOptions = ['Yes', 'N/A only onsite check', 'No']
const columnEValues = ref<Record<number, string>>({})

onMounted(() => {
  initializeColumnEValues()
})

watch(() => props.data, () => {
  initializeColumnEValues()
}, { deep: true })

function initializeColumnEValues() {
  columnEValues.value = {}
  props.data.rows.forEach((row, index) => {
    const value = row[4] as string | null
    if (value && validOptions.includes(value)) {
      columnEValues.value[index] = value
    } else if (value) {
      // Invalid value, will show as first option with warning
      columnEValues.value[index] = value
    } else {
      columnEValues.value[index] = validOptions[0]
    }
  })
}

function getOptionsForRow(rowIndex: number): string[] {
  const currentValue = props.data.rows[rowIndex][4] as string | null
  if (currentValue && !validOptions.includes(currentValue)) {
    return [currentValue, ...validOptions]
  }
  return validOptions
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
</script>

