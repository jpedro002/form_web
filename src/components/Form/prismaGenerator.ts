import type { FieldDef } from "./types"

export interface PrismaGeneratorOptions {
  dbDialect: "sqlite" | "postgresql" | "mysql" | "mongodb"
  parentModelName: string
  idType: "uuid" | "cuid" | "autoincrement"
  generateEnums: boolean
}

// Auxiliares de formatação de string
function capitalize(str: string): string {
  if (!str) return ""
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function sanitizeIdentifier(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove acentos
    .replace(/[^a-zA-Z0-9_]/g, "") // Remove caracteres especiais
    .replace(/^\d+/, "") // Remove números no início
}

export function generatePrismaSchema(fields: FieldDef[], options: PrismaGeneratorOptions): string {
  const { dbDialect, parentModelName, idType, generateEnums } = options
  const sanitizedModelName = capitalize(sanitizeIdentifier(parentModelName || "FormSubmission"))

  let output = ""

  // 1. Bloco de Configuração (Generator e Datasource)
  output += `// ==========================================\n`
  output += `// CONFIGURAÇÃO DO PRISMA SCHEMA\n`
  output += `// ==========================================\n\n`
  output += `generator client {\n`
  output += `  provider = "prisma-client-js"\n`
  output += `}\n\n`

  output += `datasource db {\n`
  switch (dbDialect) {
    case "sqlite":
      output += `  provider = "sqlite"\n`
      output += `  url      = "file:./dev.db"\n`
      break
    case "postgresql":
      output += `  provider = "postgresql"\n`
      output += `  url      = env("DATABASE_URL")\n`
      break
    case "mysql":
      output += `  provider = "mysql"\n`
      output += `  url      = env("DATABASE_URL")\n`
      break
    case "mongodb":
      output += `  provider = "mongodb"\n`
      output += `  url      = env("DATABASE_URL")\n`
      break
  }
  output += `}\n\n`

  // Armazenar enums gerados
  interface EnumDef {
    name: string
    options: string[]
  }
  const enums: EnumDef[] = []

  // Armazenar sub-modelos (provenientes de fieldArray)
  interface SubModelDef {
    name: string
    fields: FieldDef[]
  }
  const subModels: SubModelDef[] = []

  // 2. Função auxiliar para mapear campos individuais
  const mapFieldToPrisma = (
    field: FieldDef,
    modelName: string
  ): { line: string; comment?: string } => {
    if (!("name" in field) || !field.name) return { line: "" }
    const name = sanitizeIdentifier(field.name)
    const isRequired = "required" in field && field.required
    const isOptional = !isRequired
    const optionalSign = isOptional ? "?" : ""

    // Ignorar campos puramente visuais do front-end
    if (field.type === "label" || field.type === "button" || field.type === "custom") {
      return { line: "" }
    }

    switch (field.type) {
      case "text":
      case "password":
      case "tel": {
        const defaultVal = "defaultValue" in field && typeof field.defaultValue === "string" && field.defaultValue
          ? ` @default("${field.defaultValue}")`
          : ""
        return { line: `  ${name} String${optionalSign}${defaultVal}` }
      }

      case "email": {
        // Campo email geralmente é único no banco
        const isEmailField = name.toLowerCase().includes("email")
        const uniqueAttr = isEmailField ? " @unique" : ""
        return { line: `  ${name} String${optionalSign}${uniqueAttr}` }
      }

      case "number": {
        // Mapeia para Int ou Float dependendo do default
        const defaultNum = "defaultValue" in field && typeof field.defaultValue === "number" ? field.defaultValue : null
        const isFloat = defaultNum !== null && !Number.isInteger(defaultNum)
        const typeStr = isFloat ? "Float" : "Int"
        const defaultVal = defaultNum !== null ? ` @default(${defaultNum})` : ""
        return { line: `  ${name} ${typeStr}${optionalSign}${defaultVal}` }
      }

      case "currency": {
        // Decimal para SQLs normais, Float para SQLite/Mongo
        const typeStr = dbDialect === "sqlite" || dbDialect === "mongodb" ? "Float" : "Decimal"
        return { line: `  ${name} ${typeStr}${optionalSign}` }
      }

      case "boolean": {
        const defaultBool = "defaultValue" in field && typeof field.defaultValue === "boolean"
          ? field.defaultValue
          : false
        return { line: `  ${name} Boolean${optionalSign} @default(${defaultBool})` }
      }

      case "date":
      case "datetime": {
        return { line: `  ${name} DateTime${optionalSign}` }
      }

      case "picker":
      case "searchPicker": {
        const optionsList = "options" in field && Array.isArray(field.options) ? field.options : []
        const isMulti = "multiSelect" in field && field.multiSelect

        if (isMulti) {
          // Multisseleção
          if (dbDialect === "postgresql" || dbDialect === "mongodb") {
            return { line: `  ${name} String[]` }
          } else {
            // SQLite ou MySQL
            return {
              line: `  ${name} String${optionalSign}`,
              comment: `// ATENÇÃO: SQLite/MySQL não aceitam arrays nativos. Salve como JSON string ou CSV.`,
            }
          }
        }

        // Single-select com Enum automático
        if (generateEnums && optionsList.length > 0) {
          const enumName = capitalize(modelName) + capitalize(name)
          const enumValues = optionsList.map((opt) =>
            sanitizeIdentifier(String(opt.value)).toUpperCase().replace(/[^A-Z0-9_]/g, "_")
          ).filter(Boolean)

          if (enumValues.length > 0) {
            // Registrar enum para depois
            if (!enums.some((e) => e.name === enumName)) {
              enums.push({ name: enumName, options: enumValues })
            }
            return { line: `  ${name} ${enumName}${optionalSign}` }
          }
        }

        // Caso padrão se Enum estiver desativado ou não houver opções
        return { line: `  ${name} String${optionalSign}` }
      }

      case "fieldArray": {
        // Relação 1-N!
        const subFields = "fields" in field && Array.isArray(field.fields) ? field.fields : []
        const subModelName = capitalize(modelName) + capitalize(name)

        // Registrar sub-modelo
        subModels.push({ name: subModelName, fields: subFields })

        return { line: `  ${name} ${subModelName}[]` }
      }

      case "hidden": {
        // Depende do default value fornecido
        const def = "defaultValue" in field ? field.defaultValue : null
        let typeStr = "String"
        let defaultAttr = ""

        if (typeof def === "boolean") {
          typeStr = "Boolean"
          defaultAttr = ` @default(${def})`
        } else if (typeof def === "number") {
          typeStr = Number.isInteger(def) ? "Int" : "Float"
          defaultAttr = ` @default(${def})`
        } else if (typeof def === "string" && def) {
          typeStr = "String"
          defaultAttr = ` @default("${def}")`
        }

        return { line: `  ${name} ${typeStr}${optionalSign}${defaultAttr}` }
      }

      default:
        return { line: "" }
    }
  }

  // 3. Montar Bloco de IDs
  const buildIdField = (): string => {
    if (dbDialect === "mongodb") {
      return `  id String @id @default(auto()) @map("_id") @db.ObjectId\n`
    }

    switch (idType) {
      case "uuid":
        return `  id String @id @default(uuid())\n`
      case "cuid":
        return `  id String @id @default(cuid())\n`
      case "autoincrement":
        return `  id Int @id @default(autoincrement())\n`
    }
  }

  // 4. Montar o Modelo Pai
  output += `// ==========================================\n`
  output += `// MODELO PRINCIPAL\n`
  output += `// ==========================================\n\n`
  output += `model ${sanitizedModelName} {\n`
  output += buildIdField()

  fields.forEach((field) => {
    const { line, comment } = mapFieldToPrisma(field, sanitizedModelName)
    if (line) {
      if (comment) {
        output += `  ${comment}\n`
      }
      output += `${line}\n`
    }
  })

  // Adicionar timestamps padrão no modelo pai
  output += `\n  createdAt DateTime @default(now())\n`
  output += `  updatedAt DateTime @updatedAt\n`
  output += `}\n\n`

  // 5. Montar os Modelos Filhos (FieldArrays)
  if (subModels.length > 0) {
    output += `// ==========================================\n`
    output += `// MODELOS RELACIONADOS (Sub-tabelas)\n`
    output += `// ==========================================\n\n`

    subModels.forEach((sub) => {
      output += `model ${sub.name} {\n`
      output += buildIdField()

      sub.fields.forEach((f) => {
        const { line, comment } = mapFieldToPrisma(f, sub.name)
        if (line) {
          if (comment) {
            output += `  ${comment}\n`
          }
          output += `${line}\n`
        }
      })

      // Adicionar relação com o pai
      const parentIdTypeStr = idType === "autoincrement" && dbDialect !== "mongodb" ? "Int" : "String"
      const parentIdTypeMongo = dbDialect === "mongodb" ? " @db.ObjectId" : ""

      output += `\n  // Relação de volta ao Pai\n`
      output += `  parentId ${parentIdTypeStr}${parentIdTypeMongo}\n`
      output += `  parent   ${sanitizedModelName} @relation(fields: [parentId], references: [id], onDelete: Cascade)\n`
      output += `}\n\n`
    })
  }

  // 6. Montar Enums
  if (enums.length > 0) {
    output += `// ==========================================\n`
    output += `// ENUMS DE INTEGRIDADE\n`
    output += `// ==========================================\n\n`

    enums.forEach((e) => {
      output += `enum ${e.name} {\n`
      e.options.forEach((opt) => {
        output += `  ${opt}\n`
      })
      output += `}\n\n`
    })
  }

  return output.trim()
}

export function generateBackendController(fields: FieldDef[], options: PrismaGeneratorOptions): string {
  const { parentModelName } = options
  const sanitizedModelName = capitalize(sanitizeIdentifier(parentModelName || "FormSubmission"))
  const prismaName = sanitizedModelName.charAt(0).toLowerCase() + sanitizedModelName.slice(1)

  let zodFieldsStr = ""
  let parserFieldsStr = ""
  let nestedCreateStr = ""

  // Auxiliar para gerar o mapeamento de tipos Zod e conversões
  fields.forEach((field) => {
    if (!("name" in field) || !field.name) return
    const name = sanitizeIdentifier(field.name)
    const isRequired = "required" in field && field.required

    // Ignora campos visuais
    if (field.type === "label" || field.type === "button" || field.type === "custom") {
      return
    }

    // 1. Zod Fields
    let zodType = "z.string()"
    switch (field.type) {
      case "email":
        zodType = "z.string().email()"
        break
      case "number":
        zodType = "z.coerce.number()"
        break
      case "currency":
        zodType = "z.coerce.number() // ou z.string()"
        break
      case "boolean":
        zodType = "z.boolean()"
        break
      case "date":
      case "datetime":
        zodType = "z.coerce.date()"
        break
      case "picker":
      case "searchPicker": {
        const isMulti = "multiSelect" in field && field.multiSelect
        if (isMulti) {
          zodType = "z.array(z.string())"
        } else {
          zodType = "z.string()"
        }
        break
      }
      case "fieldArray": {
        const subFields = "fields" in field && Array.isArray(field.fields) ? field.fields : []
        let subZod = "  z.object({\n"
        subFields.forEach((sf) => {
          if ("name" in sf && sf.name) {
            const subName = sanitizeIdentifier(sf.name)
            const subReq = "required" in sf && sf.required
            let subZodType = "z.string()"
            if (sf.type === "number") subZodType = "z.coerce.number()"
            if (sf.type === "boolean") subZodType = "z.boolean()"
            if (sf.type === "date") subZodType = "z.coerce.date()"
            subZod += `      ${subName}: ${subZodType}${subReq ? "" : ".optional()"},\n`
          }
        })
        subZod += "    })"
        zodType = `z.array(${subZod.trim()})`
        break
      }
    }

    zodFieldsStr += `  ${name}: ${zodType}${isRequired ? "" : ".optional()"},\n`

    // 2. Parser Fields (ex: convertendo strings de data enviadas pelo front para objetos Date JavaScript)
    if (field.type === "date" || field.type === "datetime") {
      parserFieldsStr += `    if (validatedData.${name}) {\n`
      parserFieldsStr += `      validatedData.${name} = new Date(validatedData.${name});\n`
      parserFieldsStr += `    }\n`
    }

    // 3. Nested Create (para fieldArrays)
    if (field.type === "fieldArray") {
      const subFields = "fields" in field && Array.isArray(field.fields) ? field.fields : []

      nestedCreateStr += `        ${name}: validatedData.${name} && validatedData.${name}.length > 0 ? {\n`
      nestedCreateStr += `          create: validatedData.${name}.map((item: any) => ({\n`
      subFields.forEach((sf) => {
        if ("name" in sf && sf.name) {
          const subName = sanitizeIdentifier(sf.name)
          if (sf.type === "date" || sf.type === "datetime") {
            nestedCreateStr += `            ${subName}: item.${subName} ? new Date(item.${subName}) : null,\n`
          } else {
            nestedCreateStr += `            ${subName}: item.${subName},\n`
          }
        }
      })
      nestedCreateStr += `          }))\n`
      nestedCreateStr += `        } : undefined,\n`
    } else {
      nestedCreateStr += `        ${name}: validatedData.${name},\n`
    }
  })

  let output = ""
  output += `// =========================================================================\n`
  output += `// BACKEND: CONTROLLER DE ROTA API (Next.js App Router)\n`
  output += `// Caminho sugerido: app/api/${prismaName}/route.ts\n`
  output += `// =========================================================================\n\n`

  output += `import { NextResponse } from "next/server";\n`
  output += `import { PrismaClient } from "@prisma/client";\n`
  output += `import { z } from "zod";\n\n`

  output += `const prisma = new PrismaClient();\n\n`

  output += `// 1. Schema de validação Zod (gerado a partir dos metadados)\n`
  output += `const submissionSchema = z.object({\n`
  output += zodFieldsStr
  output += `});\n\n`

  output += `export async function POST(request: Request) {\n`
  output += `  try {\n`
  output += `    const body = await request.json();\n\n`
  output += `    // 2. Validar payload de metadados recebido do frontend\n`
  output += `    const parseResult = submissionSchema.safeParse(body);\n\n`
  output += `    if (!parseResult.success) {\n`
  output += `      return NextResponse.json(\n`
  output += `        { success: false, errors: parseResult.error.flatten().fieldErrors },\n`
  output += `        { status: 400 }\n`
  output += `      );\n`
  output += `    }\n\n`
  output += `    const validatedData = parseResult.data;\n\n`
  output += `    // 3. Persistir dados de forma aninhada no banco de dados usando Prisma\n`
  output += `    const result = await prisma.${prismaName}.create({\n`
  output += `      data: {\n`
  output += nestedCreateStr.trim().split("\n").map(l => "      " + l).join("\n") + "\n"
  output += `      },\n`
  // Inclui sub-modelos no retorno se houver algum
  const hasSubmodels = fields.some(f => f.type === "fieldArray")
  if (hasSubmodels) {
    output += `      include: {\n`
    fields.forEach(f => {
      if (f.type === "fieldArray" && "name" in f && f.name) {
        output += `        ${sanitizeIdentifier(f.name)}: true,\n`
      }
    })
    output += `      }\n`
  }
  output += `    });\n\n`
  output += `    return NextResponse.json({\n`
  output += `      success: true,\n`
  output += `      message: "Formulário salvo com sucesso no banco de dados!",\n`
  output += `      data: result\n`
  output += `    });\n\n`
  output += `  } catch (error: any) {\n`
  output += `    console.error("Erro ao salvar formulário:", error);\n`
  output += `    return NextResponse.json(\n`
  output += `      { success: false, error: error.message || "Erro interno do servidor" },\n`
  output += `      { status: 500 }\n`
  output += `    );\n`
  output += `  }\n`
  output += `}\n`

  return output
}
