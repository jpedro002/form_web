import React, { useMemo } from "react"
import { Controller, useFieldArray, type Control, type FieldErrors } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, AlertTriangle } from "lucide-react"
import TextField from "./TextField"
import BooleanField from "./BooleanField"
import CurrencyField from "./CurrencyField"
import DateTimeField from "./DateTimeField"
import PickerField from "./PickerField"
import SearchPickerField from "./SearchPickerField"

/**
 * FieldArrayField - Componente para gerenciar arrays dinâmicos de campos (migrado de RN)
 */

interface FieldDef {
  name: string
  type: string
  label: string
  required?: boolean
  multiSelect?: boolean
  placeholder?: string
  maxLength?: number
  editable?: boolean
  multiline?: boolean
  minHeight?: number
  options?: { label: string; value: string | number }[]
  searchable?: boolean
  searchPlaceholder?: string
  emptyMessage?: string
  onSearchChange?: (query: string) => void
  opcoes?: string[] | string
  onChange?: (value: unknown) => void
}

interface FieldArrayFieldProps {
  name: string
  control: Control<Record<string, unknown>>
  fields: FieldDef[]
  label: string
  minRows?: number
  maxRows?: number
  addButtonLabel?: string
  removeButtonLabel?: string
  errors?: FieldErrors
  required?: boolean
}

const FieldArrayField: React.FC<FieldArrayFieldProps> = ({
  name,
  control,
  fields,
  label,
  minRows = 0,
  maxRows = undefined,
  addButtonLabel = "Adicionar",
  removeButtonLabel = "Remover",
  errors = {},
  required = false,
}) => {
  const { fields: arrayFields, append, remove } = useFieldArray({
    control: control as any,
    name,
  })

  const canAdd = useMemo(() => {
    if (maxRows === undefined) return true
    return arrayFields.length < maxRows
  }, [arrayFields.length, maxRows])

  const canRemoveIndex = () => arrayFields.length > minRows

  const createDefaultItem = useMemo(() => {
    const defaultItem: Record<string, unknown> = {}
    for (const field of fields) {
      switch (field.type) {
        case "boolean":
          defaultItem[field.name] = false
          break
        case "number":
        case "currency":
          defaultItem[field.name] = null
          break
        case "picker":
        case "searchPicker":
          defaultItem[field.name] = field.multiSelect ? [] : null
          break
        default:
          defaultItem[field.name] = ""
      }
    }
    return defaultItem
  }, [fields])

  const renderArrayField = (field: FieldDef, itemIndex: number) => {
    const { name: fieldName, type, label: fieldLabel, ...fieldProps } = field
    const fullFieldName = `${name}.${itemIndex}.${fieldName}`

    const fieldError = (errors as Record<string, Record<string, Record<string, { message?: string }>>>)?.[name]?.[itemIndex]?.[fieldName]

    let errorMessage: string | null = null
    if (fieldError) {
      if (typeof fieldError === "string") {
        errorMessage = fieldError
      } else if (fieldError?.message && typeof fieldError.message === "string") {
        errorMessage = fieldError.message
      }
    }

    return (
      <Controller
        control={control}
        name={fullFieldName}
        key={fullFieldName}
        render={({ field: { onChange, value } }) => {
          if (typeof value === "object" && value !== null && !Array.isArray(value)) {
            return (
              <div className="rounded-lg border border-destructive bg-destructive/5 p-3">
                <p className="font-bold text-destructive">Erro de Dados</p>
                <p className="mt-1 text-xs text-destructive">
                  Campo {fieldName} recebeu dados inválidos. Por favor, recarregue.
                </p>
              </div>
            )
          }

          const handleChange = (newValue: unknown) => {
            onChange(newValue)
            if (fieldProps.onChange) {
              fieldProps.onChange(newValue)
            }
          }

          switch (type) {
            case "text":
            case "email":
            case "password":
            case "tel":
            case "number":
              return (
                <TextField
                  value={value as string}
                  onChangeText={handleChange as (v: string) => void}
                  placeholder={fieldProps.placeholder || `${fieldLabel}...`}
                  error={errorMessage}
                  inputType={type as "text" | "email" | "password" | "tel" | "number"}
                  fieldName={fieldName}
                  maxLength={fieldProps.maxLength}
                  editable={fieldProps.editable !== false}
                  multiline={fieldProps.multiline}
                  minHeight={fieldProps.minHeight}
                />
              )

            case "currency":
              return (
                <CurrencyField
                  value={value as string}
                  onChange={handleChange as (v: string) => void}
                  error={errorMessage}
                  editable={fieldProps.editable !== false}
                />
              )

            case "date":
              return (
                <DateTimeField
                  value={value as string}
                  onChange={handleChange as (v: string) => void}
                  error={errorMessage}
                  mode="date"
                  editable={fieldProps.editable !== false}
                />
              )

            case "datetime":
              return (
                <DateTimeField
                  value={value as string}
                  onChange={handleChange as (v: string) => void}
                  error={errorMessage}
                  mode="datetime"
                  editable={fieldProps.editable !== false}
                />
              )

            case "boolean":
              return (
                <BooleanField
                  value={value as boolean}
                  onChange={handleChange as (v: boolean) => void}
                  error={errorMessage}
                  editable={fieldProps.editable !== false}
                  opcoes={fieldProps.opcoes}
                />
              )

            case "picker":
              return (
                <PickerField
                  value={value as string}
                  onChange={handleChange as (v: string) => void}
                  error={errorMessage}
                  editable={fieldProps.editable !== false}
                  options={fieldProps.options}
                />
              )

            case "searchPicker":
              return (
                <SearchPickerField
                  value={value as string}
                  onChange={handleChange as (v: string | number | (string | number)[]) => void}
                  error={errorMessage}
                  label={fieldLabel}
                  editable={fieldProps.editable !== false}
                  options={fieldProps.options}
                  searchable={fieldProps.searchable}
                  searchPlaceholder={fieldProps.searchPlaceholder}
                  placeholder={fieldProps.placeholder}
                  multiSelect={fieldProps.multiSelect}
                  onSearchChange={fieldProps.onSearchChange}
                  emptyMessage={fieldProps.emptyMessage}
                />
              )

            default:
              return (
                <p className="text-sm text-destructive">
                  Tipo desconhecido: {type}
                </p>
              )
          }
        }}
      />
    )
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="space-y-1">
        <Label className="text-base font-bold">
          {typeof label === "string" ? label : `[Invalid label]`}
          {required && <span className="text-destructive"> *</span>}
        </Label>
        <p className="text-xs text-muted-foreground">
          {arrayFields.length} {arrayFields.length === 1 ? "item" : "itens"}
          {maxRows && ` de ${maxRows}`}
        </p>
      </div>

      {/* Items */}
      <div className="space-y-4">
        {arrayFields.length === 0 ? (
          <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/30 p-6">
            <p className="text-center text-sm text-muted-foreground">
              Nenhum item adicionado. Clique em &ldquo;{addButtonLabel}&rdquo; para começar.
            </p>
          </div>
        ) : (
          arrayFields.map((item, index) => (
            <Card key={item.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/30 px-4 py-3">
                <Badge variant="outline" className="font-semibold">
                  Item {index + 1}
                </Badge>
                {canRemoveIndex() && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                    className="h-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" />
                    {removeButtonLabel}
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-4 p-4">
                {fields.map((field) => (
                  <div key={`${name}-${index}-${field.name}`} className="space-y-1.5">
                    <Label className="text-sm font-semibold">
                      {typeof field.label === "string" ? field.label : `[Invalid]`}
                      {field.required && <span className="text-destructive"> *</span>}
                    </Label>
                    {renderArrayField(field, index)}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Button */}
      {canAdd && (
        <Button
          type="button"
          variant="outline"
          onClick={() => append(createDefaultItem)}
          className="w-full border-primary/30 text-primary hover:bg-primary/5"
        >
          <Plus className="mr-2 h-4 w-4" />
          {addButtonLabel}
        </Button>
      )}

      {/* Limit reached */}
      {!canAdd && maxRows && (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-3 dark:border-yellow-800 dark:bg-yellow-950">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
            Limite de {maxRows} itens atingido
          </p>
        </div>
      )}

      {/* Minimum not met */}
      {arrayFields.length < minRows && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
          <p className="text-xs text-destructive">
            ⚠️ Mínimo de {minRows} {minRows === 1 ? "item" : "itens"} obrigatório
            ({arrayFields.length} de {minRows})
          </p>
        </div>
      )}
    </div>
  )
}

export default FieldArrayField
