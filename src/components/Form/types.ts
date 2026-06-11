// ============================================================
// Tipos compartilhados para o componente Form (Web e RN)
// ============================================================

import type { Control, FieldErrors, UseFormSetValue, UseFormWatch } from "react-hook-form"
import type { z } from "zod"

/**
 * Opção para campos de seleção (picker, searchPicker)
 */
export interface FieldOption {
  label: string
  value: string | number
}

// ============================================================
// Definição de campo discriminada por tipo
// ============================================================

interface BaseField {
  name: string
  label: string
  required?: boolean
  requiredMessage?: string
  hidden?: boolean
  editable?: boolean
  defaultValue?: unknown
  className?: string
  visibleIf?: {
    field: string
    operator: "equals" | "notEquals" | "contains" | "greaterThan" | "lessThan"
    value: any
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange?: (value: any, helpers: { setValue: UseFormSetValue<any>; watch: UseFormWatch<any> }) => void
}

export interface TextFieldDef extends BaseField {
  type: "text"
  maxLength?: number
  minLength?: number
  multiline?: boolean
  minHeight?: number
  mask?: ((text: string) => string) | null
  placeholder?: string
  keyboardType?: string
}

export interface EmailFieldDef extends BaseField {
  type: "email"
  maxLength?: number
  placeholder?: string
}

export interface PasswordFieldDef extends BaseField {
  type: "password"
  maxLength?: number
  minLength?: number
  placeholder?: string
}

export interface TelFieldDef extends BaseField {
  type: "tel"
  maxLength?: number
  minLength?: number
  placeholder?: string
}

export interface NumberFieldDef extends BaseField {
  type: "number"
  min?: number
  max?: number
  minMessage?: string
  maxMessage?: string
  placeholder?: string
  keyboardType?: string
}

export interface BooleanFieldDef extends BaseField {
  type: "boolean"
  mustBeTrue?: boolean
  mustBeTrueMessage?: string
  opcoes?: string[] | string
  labelTrue?: string
  labelFalse?: string
}

export interface CurrencyFieldDef extends BaseField {
  type: "currency"
}

export interface DateFieldDef extends BaseField {
  type: "date"
  noFutureDate?: boolean
  alertFutureDate?: boolean
  futureDateMessage?: string
  showCurrentButton?: boolean
}

export interface DateTimeFieldDef extends BaseField {
  type: "datetime"
  noFutureDate?: boolean
  alertFutureDate?: boolean
  futureDateMessage?: string
  showCurrentButton?: boolean
}

export interface PickerFieldDef extends BaseField {
  type: "picker"
  options?: FieldOption[]
  optionsSource?: {
    url: string
    valueKey: string
    labelKey: string
    dependsOn?: string
    queryParam?: string
    resultKey?: string
  }
  placeholder?: string
}

export interface SearchPickerFieldDef extends BaseField {
  type: "searchPicker"
  options?: FieldOption[]
  optionsSource?: {
    url: string
    valueKey: string
    labelKey: string
    dependsOn?: string
    queryParam?: string
    resultKey?: string
  }
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  multiSelect?: boolean
  emptyMessage?: string
  onSearchChange?: ((query: string) => void) | null
}

export interface FieldArrayFieldDef extends BaseField {
  type: "fieldArray"
  fields: FieldDef[]
  minRows?: number
  maxRows?: number
  addButtonLabel?: string
  removeButtonLabel?: string
}

export interface HiddenFieldDef {
  name: string
  type: "hidden"
  defaultValue?: unknown
  hidden?: never
}

export interface LabelFieldDef {
  name?: string
  type: "label"
  label: string
  className?: string
  hidden?: never
  visibleIf?: {
    field: string
    operator: "equals" | "notEquals" | "contains" | "greaterThan" | "lessThan"
    value: any
  }
}

export interface ButtonFieldDef {
  name?: string
  type: "button"
  label: string
  onPress?: () => void
  disabled?: boolean
  className?: string
  renderAfter?: () => React.ReactNode
  hidden?: never
}

export interface CustomFieldDef {
  name?: string
  type: "custom"
  label?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render: (helpers: { control: Control<any>; errors: FieldErrors; setValue: UseFormSetValue<any>; watch: UseFormWatch<any> }) => React.ReactNode
  hidden?: never
}

/**
 * União discriminada de todos os tipos de campo suportados.
 * Isso dá autocomplete e segurança de tipo ao definir fields[].
 */
export type FieldDef =
  | TextFieldDef
  | EmailFieldDef
  | PasswordFieldDef
  | TelFieldDef
  | NumberFieldDef
  | BooleanFieldDef
  | CurrencyFieldDef
  | DateFieldDef
  | DateTimeFieldDef
  | PickerFieldDef
  | SearchPickerFieldDef
  | FieldArrayFieldDef
  | HiddenFieldDef
  | LabelFieldDef
  | ButtonFieldDef
  | CustomFieldDef

/**
 * Props do componente Form
 */
export interface FormProps {
  fields?: FieldDef[]
  schema?: z.ZodSchema
  data?: Record<string, unknown> | null
  showRequiredIndicator?: boolean
  onSubmit?: (data: Record<string, unknown>) => void
  onChange?: (data: Record<string, unknown>) => void
  isLoading?: boolean
  submitLabel?: string
  showSubmitButton?: boolean
  /** Modo de validação do react-hook-form */
  validationMode?: "onSubmit" | "onBlur" | "onChange" | "onTouched" | "all"
}

/**
 * Métodos expostos via ref imperativa
 */
export interface FormRef {
  reset: (values?: Record<string, unknown>) => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setValue: UseFormSetValue<any>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  watch: UseFormWatch<any>
  getValues: () => Record<string, unknown>
}
