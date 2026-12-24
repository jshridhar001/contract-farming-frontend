import { createFormHook } from '@tanstack/react-form'
import { DateField } from './date-field'
import { fieldContext, formContext } from './form-context'
import { PasswordField } from './password-field'
import { SelectField } from './select-field'
import { SubmitButton } from './submit-button'
import { SwitchField } from './switch-field'
import { TextField } from './text-field'

export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, DateField, PasswordField, SelectField, SwitchField },
  formComponents: { SubmitButton },
})
