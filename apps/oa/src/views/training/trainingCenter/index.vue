<template>
  <div class="h-full w-full">
    <!-- 根据当前页面显示不同组件 -->
    <CourseList
      v-if="currentPage === 'course'"
      @to-learning="handleToLearning"
    />
    <TrainingList
      v-else
      :current-course="currentCourse!"
      @to-course="handleToCourse"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { PlayCourseVO } from '@/api/course'

import CourseList from './components/CourseList.vue'
import TrainingList from './components/TrainingList.vue'

const currentPage = ref<'course' | 'learning'>('course')
const currentCourse = ref<PlayCourseVO>()

const handleToLearning = (course: PlayCourseVO) => {
  currentCourse.value = course
  currentPage.value = 'learning'
}

const handleToCourse = () => {
  currentPage.value = 'course'
  currentCourse.value = void 0
}
</script>
