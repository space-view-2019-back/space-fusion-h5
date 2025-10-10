<template>
  <div class="h-full w-full">
    <!-- 根据当前页面显示不同组件 -->
    <CourseList
      v-if="currentPage === 'course'"
      @to-learning="handleToLearning"
    />
    <LearningList
      v-else
      :current-course="currentCourse!"
      @to-course="handleToCourse"
    />
  </div>
</template>

<script setup lang="ts">
import { PlayCourseVO } from '@oa/api/course'

import { ref } from 'vue'

import CourseList from './components/CourseList.vue'
import LearningList from './components/LearningList.vue'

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
