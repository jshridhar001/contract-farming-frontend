import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useRouter } from '@tanstack/react-router'
import { CircleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { useAppForm } from '@/components/form/form-hook'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { signInMutationOptions } from '../api/auth.mutations'
import { loginSchema, type LoginValues } from '../schemas'

const defaultValues: LoginValues = { email: '', password: '' }

type LoginFormProps = {
  redirectTo?: string
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const signIn = useMutation(signInMutationOptions(queryClient))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: loginSchema },
    onSubmit: async ({ value }) => {
      const user = await signIn.mutateAsync(value).catch(() => null)
      if (!user) return
      toast.success(`Welcome back, ${user.name}`)
      await router.invalidate()
      if (redirectTo) {
        router.history.push(redirectTo)
      } else {
        await router.navigate({ to: '/dashboard' })
      }
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Sign in</CardTitle>
        <CardDescription>Use the email and password issued by head office.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void form.handleSubmit()
          }}
        >
          <FieldGroup>
            {signIn.isError && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>Could not sign in</AlertTitle>
                <AlertDescription>{signIn.error.message}</AlertDescription>
              </Alert>
            )}
            <form.AppField name="email">
              {(field) => (
                <field.TextField
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@bhattiagritech.com"
                />
              )}
            </form.AppField>
            <form.AppField name="password">
              {(field) => (
                <field.PasswordField
                  label="Password"
                  autoComplete="current-password"
                  labelAction={
                    <Link
                      to="/forgot-password"
                      className="text-sm text-primary underline-offset-4 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  }
                />
              )}
            </form.AppField>
            <form.AppForm>
              <form.SubmitButton size="lg" className="w-full" pendingLabel="Signing in…">
                Sign in
              </form.SubmitButton>
            </form.AppForm>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
