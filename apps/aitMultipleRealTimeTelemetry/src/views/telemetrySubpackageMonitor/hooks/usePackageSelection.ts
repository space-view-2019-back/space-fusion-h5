import { ref } from 'vue'

export const usePackageSelection = () => {
  const selectedPkgCode = ref('')

  const handlePackageListChange = (pkgCodes: string[]) => {
    selectedPkgCode.value = pkgCodes[0] || ''
  }

  return {
    selectedPkgCode,
    handlePackageListChange,
  }
}
