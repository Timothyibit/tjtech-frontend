import { defineNitroPlugin } from 'nitropack/runtime'
import { warmAllSnapshots } from '../utils/snapshotCache'

export default defineNitroPlugin(() => {
  const timer = setTimeout(() => {
    void warmAllSnapshots()
  }, 150)

  if (typeof timer.unref === 'function') {
    timer.unref()
  }
})
