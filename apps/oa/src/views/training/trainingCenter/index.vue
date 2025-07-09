<template>
  <div>
    <CourseList v-if="currentMode === 'course'" @to-learning="toLearning" />
    <LearningList
      v-if="currentMode === 'learning'"
      @to-course="toCourse"
      :current-course="currentCourse"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { BCourse } from '@/api/course'

import CourseList from './components/CourseList.vue'
import LearningList from './components/LearningList.vue'

const currentMode = ref<'course' | 'learning'>('course')

const toCourse = () => {
  currentMode.value = 'course'
}

const currentCourse = ref<BCourse>()

const toLearning = (obj: BCourse) => {
  currentCourse.value = obj
  currentMode.value = 'learning'
}
</script>
