import { createFileRoute } from '@tanstack/react-router'
import { LoginForm } from '@/features/auth/components/login-form'
import { loginSearchSchema } from '@/features/auth/schemas'

export const Route = createFileRoute('/_auth/login')({
  validateSearch: loginSearchSchema,
  staticData: { title: 'Sign in' },
  component: LoginPage,
})

function LoginPage() {
  const { redirect } = Route.useSearch()
  return <LoginForm redirectTo={redirect} />
}
