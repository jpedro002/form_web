// @ts-nocheck
// ============================================================
// Schema Zod builder — Extraído do Form para reutilização
// Gera automaticamente o schema de validação a partir dos fields
// ============================================================

import { z } from "zod"
import type { FieldDef } from "./types"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFieldDef = Record<string, any>

/**
 * Constrói o schema Zod para um campo individual
 */
export function buildSubFieldSchema(subField: AnyFieldDef): z.ZodTypeAny {
  switch (subField.type) {
    case "picker":
      if (subField.required) {
        return z
          .union([
            z.string({ required_error: subField.requiredMessage || "Por favor, selecione uma opção" }),
            z.number({ required_error: subField.requiredMessage || "Por favor, selecione uma opção" }),
            z.null(),
          ])
          .refine((val) => val !== null && val !== undefined && val !== "", {
            message: subField.requiredMessage || "Por favor, selecione uma opção",
          })
      }
      return z.union([z.string(), z.number(), z.null(), z.undefined()]).optional()

    case "searchPicker":
      if (subField.multiSelect) {
        if (subField.required) {
          return z
            .array(z.union([z.string(), z.number()]), {
              required_error: subField.requiredMessage || "Por favor, selecione pelo menos uma opção",
            })
            .min(1, subField.requiredMessage || "Por favor, selecione pelo menos uma opção")
        }
        return z.array(z.union([z.string(), z.number()])).optional()
      }
      if (subField.required) {
        return z
          .union([
            z.string({ required_error: subField.requiredMessage || "Por favor, selecione uma opção" }),
            z.number({ required_error: subField.requiredMessage || "Por favor, selecione uma opção" }),
            z.null(),
          ])
          .refine((val) => val !== null && val !== undefined && val !== "", {
            message: subField.requiredMessage || "Por favor, selecione uma opção",
          })
      }
      return z.union([z.string(), z.number(), z.null(), z.undefined()]).optional()

    case "number":
      if (subField.required) {
        return z
          .union([
            z.string({ required_error: subField.requiredMessage || "Campo obrigatório" }),
            z.number({ required_error: subField.requiredMessage || "Campo obrigatório" }),
            z.null(),
          ])
          .refine((val) => val !== null && val !== undefined && val !== "", {
            message: subField.requiredMessage || "Campo obrigatório",
          })
      }
      return z.union([z.string(), z.number(), z.null(), z.undefined()]).optional()

    case "boolean":
      if (subField.required) {
        if (subField.mustBeTrue) {
          return z.boolean().refine((val) => val === true, {
            message: subField.mustBeTrueMessage || "Este campo precisa ser confirmado",
          })
        }
        return z.boolean()
      }
      return z.boolean().optional()

    case "currency":
      if (subField.required) {
        return z
          .union([
            z
              .string({
                required_error: subField.requiredMessage || "Por favor, informe um valor",
                invalid_type_error: "Por favor, informe um valor",
              })
              .min(1, subField.requiredMessage || "Por favor, informe um valor")
              .refine((val) => val !== "R$ 0,00" && val !== "", {
                message: subField.requiredMessage || "Informe um valor válido",
              }),
            z.null(),
            z.undefined(),
          ])
          .refine(
            (val) => val !== null && val !== undefined && val !== "" && val !== "R$ 0,00",
            { message: subField.requiredMessage || "Por favor, informe um valor" }
          )
      }
      return z.union([z.string(), z.null(), z.undefined()]).optional()

    case "date": {
      let dateSchema = subField.required
        ? z
            .string({
              required_error: subField.requiredMessage || "Por favor, selecione uma data",
              invalid_type_error: "Por favor, selecione uma data",
            })
            .min(1, subField.requiredMessage || "Por favor, selecione uma data")
        : z.union([z.string(), z.null(), z.undefined()]).optional()

      if (subField.noFutureDate) {
        dateSchema = (dateSchema as z.ZodType).refine(
          (val: string | null | undefined) => {
            if (!val) return true
            try {
              const date = new Date(val)
              const now = new Date()
              const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
              const selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
              return selectedDate <= today
            } catch {
              return true
            }
          },
          { message: "Não é permitido cadastrar datas no futuro" }
        )
      }
      return dateSchema
    }

    case "datetime": {
      let dtSchema = subField.required
        ? z
            .string({
              required_error: subField.requiredMessage || "Por favor, selecione data e hora",
              invalid_type_error: "Por favor, selecione data e hora",
            })
            .min(1, subField.requiredMessage || "Por favor, selecione data e hora")
        : z.union([z.string(), z.null(), z.undefined()]).optional()

      if (subField.noFutureDate) {
        dtSchema = (dtSchema as z.ZodType).refine(
          (val: string | null | undefined) => {
            if (!val) return true
            try {
              const date = new Date(val)
              const now = new Date()
              return date <= now
            } catch {
              return true
            }
          },
          { message: "Não é permitido cadastrar datas e horas no futuro" }
        )
      }
      return dtSchema
    }

    case "email": {
      let emailSchema = z
        .string({
          required_error: subField.requiredMessage || "Por favor, informe seu e-mail",
          invalid_type_error: "Por favor, informe um e-mail válido",
        })
        .email("Por favor, informe um e-mail válido")

      if (subField.maxLength) {
        emailSchema = emailSchema.max(subField.maxLength, `O e-mail deve ter no máximo ${subField.maxLength} caracteres`)
      }
      if (subField.required) {
        return emailSchema.min(1, subField.requiredMessage || "Por favor, informe seu e-mail")
      }
      return z.union([emailSchema, z.literal(""), z.null(), z.undefined()]).optional()
    }

    case "password": {
      let passSchema = z.string({
        required_error: subField.requiredMessage || "Por favor, informe sua senha",
        invalid_type_error: "Por favor, informe sua senha",
      })
      if (subField.maxLength) {
        passSchema = passSchema.max(subField.maxLength, `A senha deve ter no máximo ${subField.maxLength} caracteres`)
      }
      if (subField.required) {
        let s = passSchema.min(1, subField.requiredMessage || "Por favor, informe sua senha")
        if (subField.minLength && subField.minLength > 1) {
          s = s.min(subField.minLength, `A senha deve ter pelo menos ${subField.minLength} caracteres`)
        }
        return s
      }
      return passSchema.optional()
    }

    case "tel": {
      let telSchema = z.string({
        required_error: subField.requiredMessage || "Por favor, informe seu telefone",
        invalid_type_error: "Por favor, informe seu telefone",
      })
      if (subField.maxLength) {
        telSchema = telSchema.max(subField.maxLength, `O telefone deve ter no máximo ${subField.maxLength} caracteres`)
      }
      if (subField.required) {
        let s = telSchema.min(1, subField.requiredMessage || "Por favor, informe seu telefone")
        if (subField.minLength && subField.minLength > 1) {
          s = s.min(subField.minLength, `O telefone deve ter pelo menos ${subField.minLength} caracteres`)
        }
        return s
      }
      return z.union([telSchema, z.literal(""), z.null(), z.undefined()]).optional()
    }

    case "text":
    default: {
      let textSchema = z.string({
        required_error: subField.requiredMessage || "Este campo é obrigatório",
        invalid_type_error: subField.requiredMessage || "Este campo é obrigatório",
      })
      if (subField.maxLength) {
        textSchema = textSchema.max(subField.maxLength, `Deve ter no máximo ${subField.maxLength} caracteres`)
      }
      if (subField.required) {
        let s = textSchema.min(1, subField.requiredMessage || "Este campo é obrigatório")
        if (subField.minLength && subField.minLength > 1) {
          s = s.min(subField.minLength, `Deve ter pelo menos ${subField.minLength} caracteres`)
        }
        return s
      }
      return textSchema.optional()
    }
  }
}

/**
 * Constrói o schema Zod completo a partir de um array de fields.
 * Pode ser usado tanto pelo FormWeb quanto pelo Form RN.
 */
export function buildFormSchema(fields: FieldDef[], existingSchema?: z.ZodSchema): z.ZodSchema {
  if (existingSchema) return existingSchema

  const shape: Record<string, z.ZodTypeAny> = {}

  fields.forEach((field) => {
    // Campos sem name não participam do schema
    if (!("name" in field) || !field.name) return

    let fieldSchema: z.ZodTypeAny

    switch (field.type) {
      case "fieldArray":
        if ("fields" in field && field.fields && Array.isArray(field.fields)) {
          const itemShape: Record<string, z.ZodTypeAny> = {}
          for (const subField of field.fields) {
            if ("name" in subField && subField.name) {
              itemShape[subField.name] = buildSubFieldSchema(subField as AnyFieldDef)
            }
          }
          const itemSchema = z.object(itemShape).passthrough()
          const minRows = "minRows" in field ? field.minRows : 0
          const maxRows = "maxRows" in field ? field.maxRows : undefined
          if (field.required && minRows && minRows > 0) {
            fieldSchema = z.array(itemSchema).min(minRows, `Mínimo de ${minRows} itens obrigatório`)
          } else if (maxRows) {
            fieldSchema = z.array(itemSchema).max(maxRows, `Máximo de ${maxRows} itens`)
          } else {
            fieldSchema = z.array(itemSchema).optional()
          }
        } else {
          fieldSchema = z.array(z.any()).optional()
        }
        break

      case "hidden":
        fieldSchema = z
          .union([z.string(), z.number(), z.boolean(), z.null(), z.undefined(), z.array(z.any()), z.object({}).passthrough()])
          .optional()
        break

      case "label":
      case "button":
      case "custom":
        // Esses tipos não geram schema
        return

      default:
        fieldSchema = buildSubFieldSchema(field as AnyFieldDef)
        break
    }

    if ("visibleIf" in field && field.visibleIf) {
      fieldSchema = fieldSchema.optional()
    }

    shape[field.name] = fieldSchema
  })

  return z.object(shape).passthrough()
}

/**
 * Calcula os valores padrão para inicialização do formulário.
 */
export function buildDefaultValues(
  fields: FieldDef[],
  data: Record<string, unknown> | null
): Record<string, unknown> {
  return fields.reduce((acc: Record<string, unknown>, field) => {
    // Campos sem name não participam dos valores
    if (!("name" in field) || !field.name) return acc

    // Se temos data e o campo existe nela, usa o valor de data
    if (data && data[field.name] !== undefined) {
      if (
        field.type === "date" &&
        data[field.name] &&
        typeof data[field.name] === "string" &&
        (data[field.name] as string).includes("T")
      ) {
        acc[field.name] = (data[field.name] as string).split("T")[0]
      } else {
        acc[field.name] = data[field.name]
      }
    } else {
      // Valores padrão baseados no tipo
      switch (field.type) {
        case "boolean":
          acc[field.name] = ("mustBeTrue" in field && field.mustBeTrue)
            ? false
            : ("defaultValue" in field && field.defaultValue !== undefined ? field.defaultValue : false)
          break
        case "number":
        case "currency":
          acc[field.name] = "defaultValue" in field && field.defaultValue !== undefined ? field.defaultValue : null
          break
        case "picker":
          acc[field.name] = "defaultValue" in field && field.defaultValue !== undefined ? field.defaultValue : null
          break
        case "searchPicker":
          acc[field.name] = "multiSelect" in field && field.multiSelect
            ? ("defaultValue" in field && field.defaultValue !== undefined ? field.defaultValue : [])
            : ("defaultValue" in field && field.defaultValue !== undefined ? field.defaultValue : null)
          break
        case "hidden":
          acc[field.name] = "defaultValue" in field && field.defaultValue !== undefined ? field.defaultValue : undefined
          break
        case "label":
        case "button":
        case "custom":
          // Esses tipos não geram valores
          break
        default:
          acc[field.name] = "defaultValue" in field && field.defaultValue !== undefined ? field.defaultValue : ""
      }
    }
    return acc
  }, {})
}
