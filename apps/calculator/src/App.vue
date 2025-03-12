<template>
  <div class="calculator">
    <h1>Calculator</h1>
    <Input v-model="display" disabled />
    <div class="buttons">
      <Button v-for="btn in buttons" :key="btn" @click="handleClick(btn)">
        {{ btn }}
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Button, Input } from '@monorepo/ui'

const display = ref('')
const buttons = [
  '7',
  '8',
  '9',
  '/',
  '4',
  '5',
  '6',
  '*',
  '1',
  '2',
  '3',
  '-',
  'C',
  '0',
  '=',
  '+',
]

const handleClick = (value: string) => {
  if (value === 'C') {
    display.value = ''
  } else if (value === '=') {
    try {
      display.value = eval(display.value)
    } catch {
      display.value = 'Error'
    }
  } else {
    display.value += value
  }
}
</script>

<style scoped>
.calculator {
  max-width: 300px;
  margin: 20px auto;
  padding: 20px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.buttons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-top: 20px;
}

h1 {
  text-align: center;
  margin-bottom: 20px;
}
</style>
