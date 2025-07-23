<template>
  <div class="card flex justify-center">
    <Select
      v-model="selectedIcon"
      :options="iconOptions"
      optionLabel="name"
      placeholder="请选择符号"
      class="p-select-icon"
      :class="isActive ? '--active-icon' : ''"
      filter
      :pt="{
        overlay: { class: 'p-select-icon-overlay' },
      }"
    >
      <template #value="slotProps">
        <div v-if="slotProps.value" class="flex items-center">
          <div v-html="svg"></div>
        </div>
        <span v-else>
          {{ slotProps.placeholder }}
        </span>
      </template>
      <template #option="slotProps">
        <div class="flex items-center">
          <svg-icon
            :icon-class="slotProps.option.name"
            size="14px"
            color="#e7eff9"
          />
          <div class="ml-4">{{ slotProps.option.name }}</div>
        </div>
      </template>
    </Select>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  selectedValue: {
    type: String,
    default: 'home-large',
  },
  isActive: {
    type: Boolean,
    default: false,
  },
})

const svg = `<svg
            width="15"
            height="13"
            viewBox="0 0 15 13"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M14.169 6.23946L8.33028 0.601992C7.0871 -0.752489 5.91423 0.601992 5.91423 0.601992L0.0755147 6.03808C-0.367517 7.73512 1.28349 7.24615 1.28349 7.24615L6.1156 2.81677C7.23872 1.69424 8.12894 2.81677 8.12894 2.81677L13.1624 7.44751C14.6551 7.74791 14.169 6.23946 14.169 6.23946Z"
              fill="#29282D"
            />
            <path
              d="M7.92737 4.02276C7.92737 4.02276 7.025 3.25084 6.31679 4.02276L1.68604 8.25088V11.6736C1.68604 11.6736 1.89163 11.976 2.29002 12.0763C2.47761 12.0495 5.71278 12.0763 5.71278 12.0763V9.86158C5.71278 9.86158 5.68387 9.70308 5.91404 9.66021H8.33009C8.33009 9.66021 8.50748 9.53004 8.53146 9.86158V12.0763H11.7529C11.7529 12.0763 12.2767 12.1398 12.357 11.6735V8.25088L7.92737 4.02276Z"
              fill="#29282D"
            />
          </svg>`

const emit = defineEmits(['changeIcon'])

const selectedIcon = computed({
  get() {
    return {
      name: props.selectedValue,
    }
  },
  set(value) {
    emit('changeIcon', value)
  },
})

const svgFiles = import.meta.glob('@/assets/icons/*.svg', { eager: true })

const iconOptions = computed(() => {
  return Object.keys(svgFiles).map((key) => {
    const name = key.split('/').pop().replace('.svg', '')
    return { name }
  })
})
</script>

<style lang="scss" scoped>
:deep(.p-select-icon) {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;

  .p-select-dropdown {
    display: none !important;
  }

  .p-select-label {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }

  &.--active-icon {
    background-color: #a9dfd8;
    border-color: #a9dfd8 !important;
  }
}
</style>

<style lang="scss">
.p-select-icon-overlay {
  max-width: 180px !important;

  .p-select-filter {
    height: 24px !important;
  }

  .p-inputtext {
    font-size: 12px !important;
  }

  .p-select-option {
    padding: 4px 8px;
  }
}
</style>
