import { defineStore } from 'pinia'

interface TargetFeature {
  key: string
  type: string
  name: string
  area?: number
  description?: string
  positions: any[]
  userName?: string
}

interface RoughFeature extends TargetFeature {
  targetKey?: string
  targetName?: string
  visibleDetail?: any
  visibleDetailChild?: any
  taskType?: string
  lateralSwingAngleRange?: string
  taskDetail?: any
  entityIds?: string[]
  entityChildIds?: string[]
  dataTransmissionTaskIds?: Set<string>
  demandDetail?: any
  dataType?: string
  associatedTasks?: any[]
}

interface Satellite {
  id: string
  cnName: string
  constellation?: string
}

export const useImagingPlanningStore = defineStore('imagingPlanning', {
  state: () => ({
    isCollapse: true,
    currentStep: 1,
    featureList: [] as TargetFeature[],
    roughList: [] as RoughFeature[],
  }),
  actions: {
    onOpen() {
      // Logic for opening sidebar or related actions
      console.log('Imaging Planning opened')
    },
    onExit() {
      // Logic for exiting sidebar or related actions
      console.log('Imaging Planning exited')
    },
    setIsCollapse(value: boolean) {
      this.isCollapse = value
    },
    setCurrentStep(step: number) {
      this.currentStep = step
    },
    setFeatureList(list: TargetFeature[]) {
      this.featureList = list
    },
    setRoughList(list: RoughFeature[]) {
      this.roughList = list
    },
  },
})
