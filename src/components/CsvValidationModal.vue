<template>
  <dialog ref="modal" class="modal">
    <div class="modal-box w-11/12 max-w-lg bg-white">
      <div class="flex justify-between items-start mb-4">
        <h3 class="font-bold text-xl text-gray-900">CSV validation</h3>
        <button
          class="btn btn-sm btn-circle bg-gray-100 hover:bg-gray-200 text-gray-700 border-none"
          @click="choose('abort')"
        >
          ✕
        </button>
      </div>

      <p class="text-gray-700 mb-4">
        <strong>{{ problematicCount }} row(s)</strong> have inconsistent column counts. This usually happens when
        cell values contain unquoted semicolons (e.g. in the File column).
      </p>

      <p class="text-sm text-gray-600 mb-6">
        How would you like to proceed?
      </p>

      <div class="space-y-3">
        <button
          class="btn btn-block justify-start bg-blue-50 border-blue-200 text-blue-900 hover:bg-blue-100"
          @click="choose('merge')"
        >
          <span class="font-medium">Continue with merge</span>
          <span class="text-sm font-normal block mt-1 text-blue-700">
            Merge overflow columns back into the File column (recommended)
          </span>
        </button>

        <button
          class="btn btn-block justify-start bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100"
          @click="choose('skip')"
        >
          <span class="font-medium">Skip problematic rows</span>
          <span class="text-sm font-normal block mt-1 text-amber-700">
            Remove {{ problematicCount }} row(s) and process the rest
          </span>
        </button>

        <button
          class="btn btn-block justify-start bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200"
          @click="choose('abort')"
        >
          <span class="font-medium">Abort</span>
          <span class="text-sm font-normal block mt-1 text-gray-600">
            Cancel and fix the file manually
          </span>
        </button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button type="button" @click="choose('abort')">close</button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CsvValidationStrategy } from '../utils/csvUtils'

const props = defineProps<{
  problematicCount: number
}>()

const emit = defineEmits<{
  (e: 'choose', strategy: CsvValidationStrategy): void
}>()

const modal = ref<HTMLDialogElement | null>(null)

function open() {
  modal.value?.showModal()
}

function choose(strategy: CsvValidationStrategy) {
  modal.value?.close()
  emit('choose', strategy)
}

defineExpose({ open })
</script>
