<template>
  <component :is="getCompName" :data="data" />
</template>
<script lang="ts">
import { GroupTypeEnum } from '../types'
import FlowCard from './FlowCard.vue'
import FlowRoute from './FlowRoute.vue'

export default {
  components: {
    FlowCard,
    FlowRoute,
  },
  props: {
    data: { type: Object },
  },
  computed: {
    getCompName() {
      let groupType = this.data?.groupType
      if (groupType === GroupTypeEnum.CARD) {
        return 'FlowCard'
      } else {
        return 'FlowRoute'
      }
    },
  },
}
</script>
<style lang="scss" scoped></style>
