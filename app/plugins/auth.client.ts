import { defineNuxtPlugin } from '#app'
import { useUserSession, useRuntimeConfig } from '#imports'

export default defineNuxtPlugin(async (nuxtApp) => {
  const config = useRuntimeConfig()
  const { fetchUser } = useUserSession()
  
  try {
    // Safely grab the URL. Falls back to localhost if the config isn't fully loaded
    const apiUrl = (config.public.apiBaseUrl || config.public.apiUrl || 'http://localhost:8000/api') as string;
    
    // Strip '/api' from the end so we can hit the base Laravel domain
    const sanctumUrl = apiUrl.replace(/\/api\/?$/, '') + '/sanctum/csrf-cookie';

    // 1. Handshake: Ask Laravel to set the XSRF-TOKEN cookie securely
    await $fetch(sanctumUrl, {
      credentials: 'include'
    })
    
    // 2. Now that we have the security token, check if the user is logged in
    await fetchUser()
  } catch (error) {
    console.error('Failed to initialize session with Laravel', error)
  }
})