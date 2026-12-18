// Racine : cache des requêtes, messages éphémères, routeur ; cache vidé à la fin de session
import { QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'
import { sessionStore } from '../auth/session'
import { ToastProvider } from '../components/feedback/ToastProvider'
import { queryClient } from './queryClient'
import { router } from './router'

export default function App() {
  useEffect(
    () =>
      sessionStore.subscribe(() => {
        if (!sessionStore.get()) queryClient.clear()
      }),
    [],
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>
  )
}
