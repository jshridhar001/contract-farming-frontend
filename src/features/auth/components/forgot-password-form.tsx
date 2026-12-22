import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, CircleAlert, MailCheck } from 'lucide-react'
import { useAppForm } from '@/components/form/form-hook'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { requestPasswordResetMutationOptions } from '../api/auth.mutations'
import { forgotPasswordSchema, type ForgotPasswordValues } from '../schemas'

const defaultValues: ForgotPasswordValues = { email: '' }

function BackToSignIn() {
  return (
    <Button variant="ghost" className="w-full" render={<Link to="/login" />}>
      <ArrowLeft aria-hidden />
      Back to sign in
    </Button>
  )
}

export function ForgotPasswordForm() {
  const requestReset = useMutation(requestPasswordResetMutationOptions())

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: forgotPasswordSchema },
    onSubmit: async ({ value }) => {
      try {
        await requestReset.mutateAsync(value)
      } catch {
        // Error is rendered from the mutation state.
      }
    },
  })

  if (requestReset.isSuccess) {
    return (
      <Card>
        <CardHeader>
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MailCheck className="size-5" aria-hidden />
          </span>
          <CardTitle className="text-xl">Check your email</CardTitle>
          <CardDescription>
            If an account exists for{' '}
            <span className="font-medium text-foreground">{requestReset.data.email}</span>, we
            have sent a link to reset your password. The link expires in one hour.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex-col gap-2">
          <Button variant="outline" className="w-full" onClick={() => requestReset.reset()}>
            Use a different email
          </Button>
          <BackToSignIn />
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Forgot your password?</CardTitle>
        <CardDescription>
          Enter your work email and we will send you a link to reset it.
        </CardDescription>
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
            {requestReset.isError && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>Could not send the reset link</AlertTitle>
                <AlertDescription>{requestReset.error.message}</AlertDescription>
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
            <form.AppForm>
              <form.SubmitButton size="lg" className="w-full" pendingLabel="Sending link…">
                Send reset link
              </form.SubmitButton>
            </form.AppForm>
            <BackToSignIn />
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
