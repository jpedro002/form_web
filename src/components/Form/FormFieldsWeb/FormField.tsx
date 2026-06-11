// ============================================================
// FormField — Componente memoizado que renderiza um campo
// Extraído do renderField do Form para permitir React.memo
// ============================================================

import React, { useCallback, useId } from "react"
import { Controller, useWatch, type Control, type FieldErrors, type UseFormSetValue, type UseFormWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import type { FieldDef } from "../types"
import {
  BooleanField,
  CurrencyField,
  DateTimeField,
  FieldArrayField,
  PickerField,
  SearchPickerField,
  TextField,
} from "./index"

interface FormFieldProps {
  field: FieldDef
  index: number
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>
  errors: FieldErrors
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setValue: UseFormSetValue<any>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  watch: UseFormWatch<any>
}

const FormField = React.memo<FormFieldProps>(({ field, index, control, errors, setValue, watch }) => {
  const errorId = useId()
  const fieldId = useId()

  const name = "name" in field ? field.name : ""
  const label = "label" in field ? field.label : ""
  const required = "required" in field ? field.required : false
  const customOnChange = "onChange" in field ? field.onChange : undefined
  const safeLabel = typeof label === "string" && label ? label : ""

  const handleChange = useCallback(
    (rhfOnChange: (v: unknown) => void) => (newValue: unknown) => {
      rhfOnChange(newValue)
      if (customOnChange) {
        customOnChange(newValue, { setValue, watch })
      }
    },
    [customOnChange, setValue, watch]
  )

  // ==========================================
  // BUSCA DE OPÇÕES DINÂMICAS DE API (optionsSource)
  // ==========================================
  const [dynamicOptions, setDynamicOptions] = React.useState<any[]>([])
  const [loadingOptions, setLoadingOptions] = React.useState(false)

  const optionsSource = "optionsSource" in field ? field.optionsSource : undefined
  const dependsOnValue = useWatch({
    control,
    name: optionsSource?.dependsOn || "_dummyDepends",
    defaultValue: ""
  })

  React.useEffect(() => {
    if (!optionsSource || !optionsSource.url) {
      setDynamicOptions([])
      return
    }

    // Se depende de outro campo e ele não tem valor, limpa as opções
    if (optionsSource.dependsOn && (dependsOnValue === null || dependsOnValue === undefined || dependsOnValue === "")) {
      setDynamicOptions([])
      return
    }

    let active = true
    const fetchOptions = async () => {
      setLoadingOptions(true)
      try {
        let url = optionsSource.url
        if (optionsSource.dependsOn && dependsOnValue !== null && dependsOnValue !== undefined) {
          const param = optionsSource.queryParam || optionsSource.dependsOn
          const connector = url.includes("?") ? "&" : "?"
          url += `${connector}${param}=${encodeURIComponent(String(dependsOnValue))}`
        }

        const res = await fetch(url)
        if (!res.ok) throw new Error("Erro")
        const data = await res.json()

        let arrayData: any[] = []
        if (Array.isArray(data)) {
          arrayData = data
        } else if (data && typeof data === "object") {
          const rKey = optionsSource.resultKey
          if (rKey) {
            // Suporta caminhos aninhados com ponto, ex: 'response.results' ou 'data.items'
            const parts = rKey.split(".")
            let current: any = data
            for (const part of parts) {
              if (current && typeof current === "object" && part in current) {
                current = current[part]
              } else {
                current = undefined
                break
              }
            }
            if (Array.isArray(current)) {
              arrayData = current
            }
          }

          // Fallback se resultKey não retornar array ou se não foi especificada
          if (arrayData.length === 0) {
            if (Array.isArray(data.results)) {
              arrayData = data.results
            } else if (Array.isArray(data.data)) {
              arrayData = data.data
            } else if (Array.isArray(data.items)) {
              arrayData = data.items
            }
          }
        }

        if (active && arrayData.length > 0) {
          const formatted = arrayData.map((item: any) => ({
            label: String(item[optionsSource.labelKey || "label"] || item.label || ""),
            value: item[optionsSource.valueKey || "value"] ?? item.value ?? "",
          }))
          setDynamicOptions(formatted)
        }
      } catch (err) {
        console.error("[Form] Erro ao carregar opções dinâmicas:", err)
      } finally {
        if (active) setLoadingOptions(false)
      }
    }

    fetchOptions()

    return () => {
      active = false
    }
  }, [optionsSource?.url, optionsSource?.dependsOn, dependsOnValue])

  // ==========================================
  // AVALIAÇÃO DE VISIBILIDADE CONDICIONAL (visibleIf)
  // ==========================================
  const visibleIf = "visibleIf" in field ? field.visibleIf : undefined

  const watchedValue = useWatch({
    control,
    name: visibleIf?.field || "_dummyVisible",
    defaultValue: ""
  })

  const isVisible = React.useMemo(() => {
    if (!visibleIf) return true

    const { operator, value } = visibleIf
    const formValue = watchedValue

    switch (operator) {
      case "equals":
        return String(formValue ?? "") === String(value ?? "")
      case "notEquals":
        return String(formValue ?? "") !== String(value ?? "")
      case "contains":
        return Array.isArray(formValue) && formValue.map(String).includes(String(value))
      case "greaterThan":
        return Number(formValue || 0) > Number(value || 0)
      case "lessThan":
        return Number(formValue || 0) < Number(value || 0)
      default:
        return true
    }
  }, [visibleIf, watchedValue])

  if (!isVisible) return null

  // Early returns para tipos que não precisam de Controller
  if ("hidden" in field && field.hidden) return null
  if (field.type === "hidden") return null

  // Label / section separator
  if (field.type === "label") {
    const labelKey = ("name" in field && field.name) || `label-${index}`
    return (
      <div key={labelKey} className="pt-4 pb-1">
        <Separator className="mb-3 bg-typography-200" />
        <p className={`text-base ${"className" in field && field.className ? field.className : "font-semibold text-typography-600"}`}>
          {field.label}
        </p>
      </div>
    )
  }

  // Custom render
  if (field.type === "custom" && typeof field.render === "function") {
    const customKey = ("name" in field && field.name) || `custom-${index}`
    return (
      <div key={customKey} className="space-y-2">
        {field.render({ control, errors, setValue, watch })}
      </div>
    )
  }

  // FieldArray
  if (field.type === "fieldArray") {
    return (
      <FieldArrayField
        key={field.name}
        name={field.name}
        control={control}
        fields={(field.fields as any) || []}
        label={field.label}
        required={field.required}
        minRows={field.minRows || 0}
        maxRows={field.maxRows}
        addButtonLabel={field.addButtonLabel || "Adicionar"}
        removeButtonLabel={field.removeButtonLabel || "Remover"}
        errors={errors}
      />
    )
  }

  // Button type
  if (field.type === "button") {
    const buttonKey = ("name" in field && field.name) || `button-${index}`
    return (
      <div key={buttonKey} className="space-y-2">
        <Button
          type="button"
          onClick={"onPress" in field ? field.onPress : undefined}
          disabled={"disabled" in field ? field.disabled : false}
          className="w-full"
          variant={"disabled" in field && field.disabled ? "ghost" : "default"}
        >
          {field.label}
        </Button>
        {"renderAfter" in field && field.renderAfter && field.renderAfter()}
      </div>
    )
  }

  // --- Campos com Controller ---
  if (!name || name.trim() === "") {
    if (import.meta.env.DEV) {
      console.warn(`[Form] Campo sem name válido encontrado:`, field)
    }
    return null
  }

  return (
    <div className="space-y-2" data-field={name}>
      <Label htmlFor={fieldId} className="text-sm font-semibold text-typography-600">
        {label}
        {required && <span className="text-primary-500"> *</span>}
      </Label>

      <Controller
        control={control}
        name={name}
        render={({ field: { onChange: rhfOnChange, value } }) => {
          const errorMessage =
            errors[name]?.message || (typeof errors[name] === "string" ? errors[name] : null)
          const hasError = !!errorMessage
          const onChangeWrapped = handleChange(rhfOnChange)

          switch (field.type) {
            case "text":
            case "email":
            case "password":
            case "tel":
            case "number":
              return (
                <div
                  role="group"
                  aria-invalid={hasError}
                  aria-describedby={hasError ? errorId : undefined}
                >
                  <TextField
                    value={value as string}
                    onChangeText={onChangeWrapped as (v: string) => void}
                    placeholder={"placeholder" in field && field.placeholder ? field.placeholder : `Digite ${safeLabel.toLowerCase()}...`}
                    error={errorMessage as string}
                    inputType={field.type}
                    fieldName={name}
                    maxLength={"maxLength" in field ? field.maxLength : undefined}
                    editable={"editable" in field ? field.editable !== false : true}
                    mask={field.type === "text" && "mask" in field ? field.mask : undefined}
                    multiline={field.type === "text" && "multiline" in field ? field.multiline : false}
                    minHeight={field.type === "text" && "minHeight" in field ? field.minHeight : 0}
                  />
                  {hasError && (
                    <p id={errorId} className="sr-only">{errorMessage as string}</p>
                  )}
                </div>
              )

            case "currency":
              return (
                <div aria-invalid={hasError} aria-describedby={hasError ? errorId : undefined}>
                  <CurrencyField
                    value={value as string}
                    onChange={onChangeWrapped as (v: string) => void}
                    error={errorMessage as string}
                    editable={"editable" in field ? field.editable !== false : true}
                  />
                </div>
              )

            case "date":
              return (
                <DateTimeField
                  value={value as string}
                  onChange={onChangeWrapped as (v: string) => void}
                  error={errorMessage as string}
                  mode="date"
                  editable={"editable" in field ? field.editable !== false : true}
                  showCurrentButton={"showCurrentButton" in field ? field.showCurrentButton !== false : true}
                  noFutureDate={"noFutureDate" in field ? field.noFutureDate === true : false}
                />
              )

            case "datetime":
              return (
                <DateTimeField
                  value={value as string}
                  onChange={onChangeWrapped as (v: string) => void}
                  error={errorMessage as string}
                  mode="datetime"
                  editable={"editable" in field ? field.editable !== false : true}
                  showCurrentButton={"showCurrentButton" in field ? field.showCurrentButton !== false : true}
                  noFutureDate={"noFutureDate" in field ? field.noFutureDate === true : false}
                />
              )

            case "boolean":
              return (
                <BooleanField
                  value={value as boolean}
                  onChange={onChangeWrapped as (v: boolean) => void}
                  error={errorMessage as string}
                  editable={"editable" in field ? field.editable !== false : true}
                  opcoes={"opcoes" in field ? field.opcoes : undefined}
                />
              )

            case "picker":
              return (
                <PickerField
                  value={value as string}
                  onChange={onChangeWrapped as (v: string) => void}
                  error={errorMessage as string}
                  editable={"editable" in field ? field.editable !== false : true}
                  options={optionsSource ? dynamicOptions : ("options" in field ? field.options : [])}
                  placeholder={loadingOptions ? "Carregando..." : ("placeholder" in field ? field.placeholder : undefined)}
                />
              )

            case "searchPicker":
              return (
                <SearchPickerField
                  value={value as string}
                  onChange={onChangeWrapped as (v: string | number | (string | number)[]) => void}
                  error={errorMessage as string}
                  label={label}
                  editable={"editable" in field ? field.editable !== false : true}
                  options={optionsSource ? dynamicOptions : ("options" in field ? field.options : [])}
                  searchable={"searchable" in field ? field.searchable : true}
                  searchPlaceholder={"searchPlaceholder" in field ? field.searchPlaceholder : undefined}
                  placeholder={loadingOptions ? "Carregando..." : ("placeholder" in field ? field.placeholder : undefined)}
                  multiSelect={"multiSelect" in field ? field.multiSelect : false}
                  onSearchChange={"onSearchChange" in field ? field.onSearchChange : null}
                  emptyMessage={"emptyMessage" in field ? field.emptyMessage : undefined}
                />
              )

            default:
              return (
                <p className="text-sm text-primary-700">
                  Tipo de campo desconhecido: {(field as { type: string }).type}
                </p>
              )
          }
        }}
      />
    </div>
  )
})

FormField.displayName = "FormField"

export default FormField
