<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useRouter } from 'vue-router'
import { ref } from 'vue'

definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: 'Sign up',
  description: 'Create an account to get started'
})

const toast = useToast()
const router = useRouter()
const { register } = useAuth()
const isLoading = ref(false)

const fields = [{
  name: 'name',
  type: 'text' as const,
  label: 'Name',
  placeholder: 'Enter your name'
}, {
  name: 'email',
  type: 'email' as const,
  label: 'Email',
  placeholder: 'Enter your email'
}, {
  name: 'password',
  label: 'Password',
  type: 'password' as const,
  placeholder: 'Enter your password'
}, {
  name: 'password_confirmation',
  label: 'Confirm Password',
  type: 'password' as const,
  placeholder: 'Confirm your password'
}]

const config = useRuntimeConfig()

const providers = [{
  label: 'Google',
  icon: 'i-simple-icons-google',
  onClick: () => {
    const targetUrl = `${config.public.apiBaseUrl}/auth/google`
    if (window.top && window.top !== window) {
      window.top.location.href = targetUrl
    } else {
      window.location.href = targetUrl
    }
  }
}, {
  label: 'GitHub',
  icon: 'i-simple-icons-github',
  onClick: () => {
    const targetUrl = `${config.public.apiBaseUrl}/auth/github`
    if (window.top && window.top !== window) {
      window.top.location.href = targetUrl
    } else {
      window.location.href = targetUrl
    }
  }
}]

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.email('Invalid email'),
  password: z.string().min(8, 'Must be at least 8 characters'),
  password_confirmation: z.string()
}).refine(data => data.password === data.password_confirmation, {
  message: "Passwords do not match",
  path: ["password_confirmation"]
})

type Schema = z.output<typeof schema>

  async function onSubmit(payload: FormSubmitEvent<Schema>) {
  isLoading.value = true
  
  try {
    await register({
      name: payload.data.name,
      email: payload.data.email,
      password: payload.data.password,
      password_confirmation: payload.data.password_confirmation
    })
    
    toast.add({ title: 'Welcome aboard!', description: 'Your account has been created.', color: 'green' })
    
    // New registrants are always assigned the 'customer' role by our backend
    router.push('/dashboard')
    
  } catch (error: any) {
    const errorMsg = error.data?.message || (error.data?.errors ? Object.values(error.data.errors).flat().join(' ') : null) || error.message || 'Unable to reach backend registration service. Please check your network and API status.'
    toast.add({ 
      title: 'Registration Failed', 
      description: errorMsg, 
      color: 'error' 
    })
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <UAuthForm
    :fields="fields"
    :schema="schema"
    :providers="providers"
    title="Create an account"
    :submit="{ label: 'Create account' }"
    :loading="isLoading"
    @submit="onSubmit"
  >
    <template #description>
      Already have an account? <ULink
        to="/login"
        class="text-primary font-medium"
      >Login</ULink>.
    </template>

    <template #footer>
      By signing up, you agree to our <ULink
        to="/"
        class="text-primary font-medium"
      >Terms of Service</ULink>.
    </template>
  </UAuthForm>
</template>