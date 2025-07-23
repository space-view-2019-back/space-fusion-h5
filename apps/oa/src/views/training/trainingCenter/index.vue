<template>
  <div class="h-full w-full">
    <!-- 根据当前页面显示不同组件 -->
    <TrainingList
      v-if="currentPage === 'course'"
      @to-learning="handleToLearning"
    />
    <LearningList
      v-else
      :current-training="currentTraining!"
      @to-course="handleToCourse"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { PlayTrainingVO, showTrainingPlayDetailApi } from '@/api/training'

import LearningList from './components/LearningList.vue'
import TrainingList from './components/TrainingList.vue'

const currentPage = ref<'course' | 'learning'>('course')
const currentTraining = ref<PlayTrainingVO>()

const handleToLearning = (course: PlayTrainingVO) => {
  currentTraining.value = course
  currentPage.value = 'learning'
}

const handleToCourse = () => {
  currentPage.value = 'course'
  currentTraining.value = void 0
}
</script>
