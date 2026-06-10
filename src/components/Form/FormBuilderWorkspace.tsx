import { useState, useMemo, useEffect } from "react"
import Form from "./FormWeb"
import type { FieldDef, FieldOption } from "./types"
import { generatePrismaSchema, generateBackendController } from "./prismaGenerator"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Settings,
  Code2,
  Database,
  Eye,
  FileCode,
  Sparkles,
  Copy,
  Check,
  AlignLeft,
  Calendar,
  CheckSquare,
  DollarSign,
  Hash,
  List,
  Layers,
  ChevronRight,
  Settings2,
  Info,
} from "lucide-react"

// ==========================================
// TEMPLATES PREDEFINIDOS
// ==========================================

const TEMPLATE_LEAD_CAPTURE: FieldDef[] = [
  { name: "_title1", type: "label", label: "📋 Contato Rápido" },
  { name: "nomeCompleto", type: "text", label: "Nome Completo", required: true, requiredMessage: "Nome é obrigatório" },
  { name: "emailCorporativo", type: "email", label: "E-mail Corporativo", required: true, requiredMessage: "Informe o e-mail" },
  { name: "telefoneContato", type: "tel", label: "Telefone de Contato" },
  {
    name: "tamanhoEmpresa",
    type: "picker",
    label: "Tamanho da Empresa",
    required: true,
    options: [
      { label: "1 a 10 funcionários", value: "PEQUENA" },
      { label: "11 a 50 funcionários", value: "MEDIA" },
      { label: "Mais de 50 funcionários", value: "GRANDE" },
    ],
  },
  { name: "aceitoTermos", type: "boolean", label: "Aceito os Termos de Privacidade", required: true, mustBeTrue: true, mustBeTrueMessage: "Você precisa aceitar os termos" },
]

const TEMPLATE_OS_COMPLETA: FieldDef[] = [
  { name: "_title1", type: "label", label: "🛠️ Abertura de Ordem de Serviço" },
  { name: "cliente", type: "text", label: "Nome do Cliente", required: true, requiredMessage: "Informe o nome do cliente" },
  {
    name: "tipoServico",
    type: "picker",
    label: "Tipo de Serviço",
    required: true,
    options: [
      { label: "Manutenção Preventiva", value: "PREVENTIVA" },
      { label: "Manutenção Corretiva", value: "CORRETIVA" },
      { label: "Instalação Nova", value: "INSTALACAO" },
    ],
  },
  { name: "valorOrcado", type: "currency", label: "Valor Orçado (R$)", required: true },
  { name: "dataAgendamento", type: "datetime", label: "Data e Hora da Visita", required: true },
  {
    name: "tecnicosAlocados",
    type: "searchPicker",
    label: "Técnicos Responsáveis",
    multiSelect: true,
    searchable: true,
    placeholder: "Selecione um ou mais técnicos",
    options: [
      { label: "Carlos Alberto", value: "carlos" },
      { label: "Ana Julia Rodrigues", value: "ana" },
      { label: "Roberto Silva", value: "roberto" },
      { label: "Mariana Souza", value: "mariana" },
    ],
  },
  { name: "observacoesTecnicas", type: "text", label: "Observações Gerais", multiline: true, maxLength: 500 },
  { name: "_title2", type: "label", label: "👥 Dependentes / Contatos de Emergência" },
  {
    name: "contatosEmergencia",
    type: "fieldArray",
    label: "Contatos de Emergência",
    addButtonLabel: "Adicionar Contato",
    removeButtonLabel: "Remover",
    fields: [
      { name: "nomeDep", type: "text", label: "Nome Completo", required: true },
      {
        name: "parentesco",
        type: "picker",
        label: "Grau de Parentesco",
        required: true,
        options: [
          { label: "Cônjuge", value: "conjuge" },
          { label: "Filho(a)", value: "filho" },
          { label: "Pai/Mãe", value: "pai_mae" },
          { label: "Outro", value: "outro" },
        ],
      },
      { name: "dataNascimento", type: "date", label: "Data de Nascimento", noFutureDate: true },
    ],
  },
]

const TEMPLATE_PRODUTOS: FieldDef[] = [
  { name: "_title1", type: "label", label: "📦 Cadastro de Produto" },
  { name: "sku", type: "text", label: "Código SKU do Produto", required: true },
  { name: "nomeProduto", type: "text", label: "Nome do Produto", required: true },
  { name: "precoVenda", type: "currency", label: "Preço de Venda (R$)", required: true },
  { name: "quantidadeEstoque", type: "number", label: "Quantidade em Estoque", required: true, defaultValue: 1 },
  {
    name: "categoria",
    type: "searchPicker",
    label: "Categoria do Produto",
    required: true,
    options: [
      { label: "Eletrônicos", value: "eletronicos" },
      { label: "Móveis e Decoração", value: "moveis" },
      { label: "Vestuário", value: "vestuario" },
      { label: "Ferramentas", value: "ferramentas" },
      { label: "Outros", value: "outros" },
    ],
  },
  { name: "ativo", type: "boolean", label: "Disponível para venda?", defaultValue: true },
]

const TEMPLATE_REGRAS_APIS: FieldDef[] = [
  { name: "_title1", type: "label", label: "💡 Demonstração: Regras de Negócio & APIs" },
  {
    name: "estadoCivil",
    type: "picker",
    label: "Estado Civil",
    required: true,
    options: [
      { label: "Solteiro(a)", value: "SOLTEIRO" },
      { label: "Casado(a)", value: "CASADO" },
      { label: "Divorciado(a)", value: "DIVORCIADO" },
    ],
  },
  {
    name: "nomeConjuge",
    type: "text",
    label: "Nome do Cônjuge",
    required: true,
    requiredMessage: "Informe o nome do cônjuge",
    visibleIf: {
      field: "estadoCivil",
      operator: "equals",
      value: "CASADO",
    },
  },
  {
    name: "estado",
    type: "picker",
    label: "Selecione o Estado",
    required: true,
    options: [
      { label: "São Paulo", value: "SP" },
      { label: "Rio de Janeiro", value: "RJ" },
    ],
  },
  {
    name: "cidade",
    type: "picker",
    label: "Selecione a Cidade (API Cascata)",
    required: true,
    optionsSource: {
      url: "/api/cidades",
      valueKey: "id",
      labelKey: "name",
      dependsOn: "estado",
      queryParam: "uf",
    },
  },
]

const TEMPLATE_RICK_MORTY: FieldDef[] = [
  { name: "_title1", type: "label", label: "🛸 Portal de Personagens - Rick and Morty (API Real)" },
  {
    name: "personagemId",
    type: "searchPicker",
    label: "Selecione o Personagem",
    required: true,
    requiredMessage: "Por favor, escolha um personagem",
    placeholder: "Buscar personagem no multiverso...",
    searchable: true,
    optionsSource: {
      url: "https://rickandmortyapi.com/api/character",
      valueKey: "id",
      labelKey: "name",
      resultKey: "results",
    },
  },
  {
    name: "verDetalhes",
    type: "boolean",
    label: "Verificar status e espécie do personagem?",
    defaultValue: false,
  },
  {
    name: "dimensaoOrigem",
    type: "text",
    label: "Dimensão de Origem (C-137, Earth, etc.)",
    required: true,
    visibleIf: {
      field: "verDetalhes",
      operator: "equals",
      value: "true",
    },
  },
]

export default function FormBuilderWorkspace() {
  // ===== Interceptador de Fetch Local (Mock de API para Cidades Cascata) =====
  useEffect(() => {
    const originalFetch = window.fetch
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const urlStr = String(input)
      if (urlStr.includes("/api/cidades")) {
        await new Promise((r) => setTimeout(r, 600)) // Simular latência de rede

        if (urlStr.includes("uf=SP")) {
          return new Response(
            JSON.stringify([
              { id: "sp_capital", name: "São Paulo (Capital)" },
              { id: "campinas", name: "Campinas" },
              { id: "santos", name: "Santos" },
            ]),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        }

        if (urlStr.includes("uf=RJ")) {
          return new Response(
            JSON.stringify([
              { id: "rj_capital", name: "Rio de Janeiro (Capital)" },
              { id: "niteroi", name: "Niterói" },
              { id: "petropolis", name: "Petrópolis" },
            ]),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        }

        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      }
      return originalFetch(input, init)
    }

    return () => {
      window.fetch = originalFetch
    }
  }, [])

  // ===== Estados do Builder =====
  const [fields, setFields] = useState<FieldDef[]>(TEMPLATE_LEAD_CAPTURE)
  const [selectedField, setSelectedField] = useState<FieldDef | null>(null)
  const [selectedFieldPath, setSelectedFieldPath] = useState<{ index: number; subIndex?: number } | null>(null)

  // ===== Opções de Geração Prisma =====
  const [dbDialect, setDbDialect] = useState<"sqlite" | "postgresql" | "mysql" | "mongodb">("postgresql")
  const [parentModelName, setParentModelName] = useState<string>("CadastroCliente")
  const [idType, setIdType] = useState<"uuid" | "cuid" | "autoincrement">("uuid")
  const [generateEnums, setGenerateEnums] = useState<boolean>(true)

  // ===== Visualização =====
  const [activeRightTab, setActiveRightTab] = useState<"preview" | "prisma" | "backend" | "metadata">("preview")
  const [activeLeftTab, setActiveLeftTab] = useState<"add" | "edit" | "templates">("add")
  const [jsonInput, setJsonInput] = useState<string>("")
  const [jsonError, setJsonError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [submittedData, setSubmittedData] = useState<Record<string, unknown> | null>(null)

  // Gera uma chave estável baseada apenas na estrutura lógica dos campos.
  // Isso evita remontar todo o formulário (e reiniciar buscas de APIs remotas) ao digitar nos campos de configuração da barra lateral.
  const formStructureKey = useMemo(() => {
    return fields
      .map((f) => `${f.name || ""}:${f.type}:${"required" in f && f.required ? "req" : "opt"}`)
      .join("|")
  }, [fields])

  // ===== Copiar Código =====
  const triggerCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(null), 2000)
  }

  // ===== Schemas Gerados =====
  const prismaSchema = useMemo(() => {
    return generatePrismaSchema(fields, { dbDialect, parentModelName, idType, generateEnums })
  }, [fields, dbDialect, parentModelName, idType, generateEnums])

  const backendController = useMemo(() => {
    return generateBackendController(fields, { dbDialect, parentModelName, idType, generateEnums })
  }, [fields, dbDialect, parentModelName, idType, generateEnums])

  // ===== Manipulação de Campos =====
  const addField = (type: FieldDef["type"]) => {
    const counter = fields.filter((f) => "type" in f && f.type === type).length + 1
    const baseName = `campo${type.charAt(0).toUpperCase() + type.slice(1)}${counter}`

    let newField: FieldDef

    if (type === "label") {
      newField = { name: `_label${Date.now()}`, type: "label", label: "Texto Informativo" }
    } else if (type === "button") {
      newField = { name: `_btn${Date.now()}`, type: "button", label: "Ação" }
    } else if (type === "custom") {
      newField = {
        name: `_custom${Date.now()}`,
        type: "custom",
        render: () => <div className="rounded border border-dashed p-4 text-center text-sm text-muted-foreground">Componente Customizado</div>,
      }
    } else if (type === "picker" || type === "searchPicker") {
      newField = {
        name: baseName,
        type: type,
        label: `Seleção de Opções ${counter}`,
        options: [
          { label: "Opção A", value: "A" },
          { label: "Opção B", value: "B" },
        ],
      }
    } else if (type === "fieldArray") {
      newField = {
        name: baseName,
        type: "fieldArray",
        label: `Sub-tabela ${counter}`,
        addButtonLabel: "Adicionar Item",
        removeButtonLabel: "Remover",
        fields: [
          { name: "nomeSub", type: "text", label: "Descrição", required: true },
          { name: "quantidadeSub", type: "number", label: "Quantidade", required: true },
        ],
      }
    } else if (type === "boolean") {
      newField = {
        name: baseName,
        type: "boolean",
        label: `Confirmação ${counter}`,
        defaultValue: false,
      }
    } else {
      newField = {
        name: baseName,
        type: type as any,
        label: `Campo de ${capitalize(type)} ${counter}`,
        required: false,
      }
    }

    const updated = [...fields, newField]
    setFields(updated)
    setSelectedFieldPath({ index: updated.length - 1 })
    setSelectedField(newField)
    setActiveLeftTab("edit")
    setSubmittedData(null)
  }

  const deleteField = (index: number, subIndex?: number) => {
    if (subIndex !== undefined) {
      // Deletar subcampo do fieldArray
      const updated = [...fields]
      const parent = updated[index] as any
      if (parent && parent.fields) {
        parent.fields.splice(subIndex, 1)
        setFields(updated)
      }
    } else {
      // Deletar campo raiz
      const updated = [...fields]
      updated.splice(index, 1)
      setFields(updated)
      setSelectedField(null)
      setSelectedFieldPath(null)
    }
    setSubmittedData(null)
  }

  const moveField = (index: number, direction: "up" | "down", subIndex?: number) => {
    if (subIndex !== undefined) {
      // Mover subcampo do fieldArray
      const updated = [...fields]
      const parent = updated[index] as any
      if (parent && parent.fields) {
        const subFieldsList = parent.fields
        const targetIndex = direction === "up" ? subIndex - 1 : subIndex + 1
        if (targetIndex >= 0 && targetIndex < subFieldsList.length) {
          const temp = subFieldsList[subIndex]
          subFieldsList[subIndex] = subFieldsList[targetIndex]
          subFieldsList[targetIndex] = temp
          setFields(updated)
          setSelectedFieldPath({ index, subIndex: targetIndex })
          setSelectedField(subFieldsList[targetIndex])
        }
      }
    } else {
      // Mover campo raiz
      const targetIndex = direction === "up" ? index - 1 : index + 1
      if (targetIndex >= 0 && targetIndex < fields.length) {
        const updated = [...fields]
        const temp = updated[index]
        updated[index] = updated[targetIndex]
        updated[targetIndex] = temp
        setFields(updated)
        setSelectedFieldPath({ index: targetIndex })
        setSelectedField(updated[targetIndex])
      }
    }
    setSubmittedData(null)
  }

  // ===== Atualizar Propriedades =====
  const updateFieldProperty = (key: string, value: any) => {
    if (!selectedFieldPath) return

    const { index, subIndex } = selectedFieldPath
    const updated = [...fields]

    if (subIndex !== undefined) {
      // Atualizar subcampo
      const parent = updated[index] as any
      if (parent && parent.fields && parent.fields[subIndex]) {
        parent.fields[subIndex] = { ...parent.fields[subIndex], [key]: value }
        setSelectedField(parent.fields[subIndex])
      }
    } else {
      // Atualizar campo raiz
      updated[index] = { ...updated[index], [key]: value }
      setSelectedField(updated[index])
    }

    setFields(updated)
    setSubmittedData(null)
  }

  // ===== Atualizar Múltiplas Propriedades =====
  const updateFieldProperties = (properties: Record<string, any>) => {
    if (!selectedFieldPath) return

    const { index, subIndex } = selectedFieldPath
    const updated = [...fields]

    if (subIndex !== undefined) {
      // Atualizar subcampo
      const parent = updated[index] as any
      if (parent && parent.fields && parent.fields[subIndex]) {
        const nextSubField = { ...parent.fields[subIndex], ...properties }
        Object.keys(properties).forEach(key => {
          if (properties[key] === undefined) {
            delete (nextSubField as any)[key]
          }
        })
        parent.fields[subIndex] = nextSubField
        setSelectedField(nextSubField)
      }
    } else {
      // Atualizar campo raiz
      const nextField = { ...updated[index], ...properties }
      Object.keys(properties).forEach(key => {
        if (properties[key] === undefined) {
          delete (nextField as any)[key]
        }
      })
      updated[index] = nextField
      setSelectedField(nextField)
    }

    setFields(updated)
    setSubmittedData(null)
  }

  // ===== Manipulação de Opções Picker =====
  const addOption = () => {
    if (!selectedField) return
    const optionsList = "options" in selectedField && Array.isArray(selectedField.options) ? selectedField.options : []
    const newOpt = { label: `Opção ${optionsList.length + 1}`, value: `VAL_${optionsList.length + 1}` }
    updateFieldProperty("options", [...optionsList, newOpt])
  }

  const deleteOption = (optIndex: number) => {
    if (!selectedField) return
    const optionsList = "options" in selectedField && Array.isArray(selectedField.options) ? selectedField.options : []
    const updatedOptions = [...optionsList]
    updatedOptions.splice(optIndex, 1)
    updateFieldProperty("options", updatedOptions)
  }

  const updateOptionProperty = (optIndex: number, key: "label" | "value", val: string) => {
    if (!selectedField) return
    const optionsList = "options" in selectedField && Array.isArray(selectedField.options) ? selectedField.options : []
    const updatedOptions = [...optionsList]
    updatedOptions[optIndex] = { ...updatedOptions[optIndex], [key]: val }
    updateFieldProperty("options", updatedOptions)
  }

  // ===== Manipulação de Subcampos do FieldArray =====
  const addSubfield = (parentIndex: number) => {
    const parent = fields[parentIndex] as any
    if (!parent || parent.type !== "fieldArray") return
    const subFieldsList = parent.fields || []
    const counter = subFieldsList.length + 1
    const newSub: FieldDef = {
      name: `subCampo${counter}`,
      type: "text",
      label: `Subcampo ${counter}`,
      required: false,
    }

    const updated = [...fields]
    ;(updated[parentIndex] as any).fields = [...subFieldsList, newSub]
    setFields(updated)
    setSelectedFieldPath({ index: parentIndex, subIndex: subFieldsList.length })
    setSelectedField(newSub)
    setSubmittedData(null)
  }

  // ===== Carregar JSON Customizado =====
  const handleLoadJson = () => {
    try {
      setJsonError(null)
      const parsed = JSON.parse(jsonInput)
      if (!Array.isArray(parsed)) {
        throw new Error("O JSON precisa ser um array de campos FieldDef[].")
      }
      setFields(parsed)
      setSelectedField(null)
      setSelectedFieldPath(null)
      setActiveRightTab("preview")
      alert("Metadados JSON carregados com sucesso!")
    } catch (e: any) {
      setJsonError(e.message || "Erro de sintaxe JSON.")
    }
  }

  // Auxiliar de capitalização
  function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  // Auxiliar para pegar o ícone representativo de cada tipo
  const getFieldIcon = (type: string) => {
    switch (type) {
      case "text":
      case "email":
      case "password":
      case "tel":
        return <AlignLeft className="h-4 w-4 text-sky-500" />
      case "number":
        return <Hash className="h-4 w-4 text-emerald-500" />
      case "boolean":
        return <CheckSquare className="h-4 w-4 text-amber-500" />
      case "currency":
        return <DollarSign className="h-4 w-4 text-indigo-500" />
      case "date":
      case "datetime":
        return <Calendar className="h-4 w-4 text-rose-500" />
      case "picker":
      case "searchPicker":
        return <List className="h-4 w-4 text-purple-500" />
      case "fieldArray":
        return <Layers className="h-4 w-4 text-fuchsia-500" />
      default:
        return <Settings className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      {/* ============================================================== */}
      {/* PAINEL ESQUERDO: CONTROLES DO BUILDER                          */}
      {/* ============================================================== */}
      <div className="w-full space-y-4 lg:w-[480px] lg:shrink-0">
        <Card className="border-border/60 shadow-lg shadow-primary/5">
          <CardHeader className="border-b bg-muted/40 py-4">
            <div className="flex items-center gap-2 text-primary">
              <Settings2 className="h-5 w-5" />
              <CardTitle className="text-lg">Controles do Builder</CardTitle>
            </div>
            <CardDescription>Configure os campos e metadados do formulário</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {/* Abas Esquerda */}
            <div className="flex border-b bg-muted/20">
              <button
                onClick={() => setActiveLeftTab("add")}
                className={`flex-1 py-2.5 text-center text-xs font-semibold border-b-2 transition-all ${
                  activeLeftTab === "add"
                    ? "border-primary text-primary bg-background"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                ➕ Adicionar Campo
              </button>
              <button
                onClick={() => {
                  setActiveLeftTab("edit")
                  if (fields.length > 0 && !selectedField) {
                    setSelectedField(fields[0])
                    setSelectedFieldPath({ index: 0 })
                  }
                }}
                className={`flex-1 py-2.5 text-center text-xs font-semibold border-b-2 transition-all ${
                  activeLeftTab === "edit"
                    ? "border-primary text-primary bg-background"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                ⚙️ Configurar ({fields.length})
              </button>
              <button
                onClick={() => setActiveLeftTab("templates")}
                className={`flex-1 py-2.5 text-center text-xs font-semibold border-b-2 transition-all ${
                  activeLeftTab === "templates"
                    ? "border-primary text-primary bg-background"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                📂 Modelos / Templates
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-4">
              {/* ============================================================== */}
              {/* ABA: ADICIONAR CAMPO                                           */}
              {/* ============================================================== */}
              {activeLeftTab === "add" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { type: "text", label: "Texto Livre", desc: "Campos de texto comum, parágrafos" },
                      { type: "number", label: "Numérico", desc: "Inteiros, decimais, quantidades" },
                      { type: "currency", label: "Moeda (BRL)", desc: "Preços, valores em Real formatado" },
                      { type: "boolean", label: "Confirmação", desc: "Caixa de sim/não ou Switch" },
                      { type: "date", label: "Data", desc: "Calendário interativo de datas" },
                      { type: "datetime", label: "Data e Hora", desc: "Data e horário completos" },
                      { type: "picker", label: "Seleção Única", desc: "Menu dropdown clássico" },
                      { type: "searchPicker", label: "Busca Avançada", desc: "Busca com multi-select e tags" },
                      { type: "email", label: "E-mail", desc: "Validação nativa de formato" },
                      { type: "tel", label: "Telefone", desc: "Formato telefônico com máscaras" },
                      { type: "fieldArray", label: "Sub-tabela / Lista", desc: "Cria um array de itens (Relação 1-N)" },
                      { type: "password", label: "Senha", desc: "Input mascarado para segurança" },
                    ].map((item) => (
                      <button
                        key={item.type}
                        onClick={() => addField(item.type as any)}
                        className="flex flex-col items-start rounded-lg border border-border/70 p-3 text-left transition-all hover:bg-muted/60 hover:border-primary/40 group active:scale-[0.98]"
                      >
                        <div className="mb-1 flex items-center gap-1.5 font-semibold text-xs group-hover:text-primary">
                          {getFieldIcon(item.type)}
                          {item.label}
                        </div>
                        <span className="text-[10px] text-muted-foreground leading-normal">{item.desc}</span>
                      </button>
                    ))}
                  </div>

                  <Separator />
                  <div className="space-y-1">
                    <p className="font-semibold text-xs text-foreground">💡 Dica Visual</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Campos puramente visuais como <strong>Títulos</strong> e <strong>Botões</strong> também podem ser inseridos no formato de metadados se necessário.
                    </p>
                    <div className="flex gap-2 pt-1">
                      <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => addField("label")}>
                        + Título Informativo
                      </Button>
                      <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => addField("button")}>
                        + Botão de Ação
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================== */}
              {/* ABA: CONFIGURAR E EDITAR                                       */}
              {/* ============================================================== */}
              {activeLeftTab === "edit" && (
                <div className="space-y-5">
                  {/* Lista de Campos Adicionados */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-muted-foreground">Estrutura de Campos</Label>
                    {fields.length === 0 ? (
                      <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                        Nenhum campo adicionado. Use a aba "Adicionar Campo" primeiro!
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {fields.map((f, i) => {
                          const isSelected = selectedFieldPath && selectedFieldPath.index === i && selectedFieldPath.subIndex === undefined
                          const fName = "name" in f ? f.name : `visual-${i}`

                          return (
                            <div key={`${fName}-${i}`} className="space-y-1">
                              <div
                                onClick={() => {
                                  setSelectedField(f)
                                  setSelectedFieldPath({ index: i })
                                }}
                                className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 text-xs transition-all cursor-pointer ${
                                  isSelected
                                    ? "bg-primary/10 border-primary text-primary font-semibold"
                                    : "bg-card border-border hover:bg-muted/40"
                                }`}
                              >
                                <div className="flex items-center gap-2 truncate">
                                  {getFieldIcon(f.type)}
                                  <span className="truncate">{(f as any).label || fName}</span>
                                  {("required" in f && (f as any).required) && (
                                    <span className="text-[10px] text-destructive">*</span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      moveField(i, "up")
                                    }}
                                    disabled={i === 0}
                                    className="p-1 hover:bg-muted rounded text-muted-foreground disabled:opacity-30"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      moveField(i, "down")
                                    }}
                                    disabled={i === fields.length - 1}
                                    className="p-1 hover:bg-muted rounded text-muted-foreground disabled:opacity-30"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      deleteField(i)
                                    }}
                                    className="p-1 hover:bg-destructive/10 text-destructive rounded"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              {/* Mostrar subcampos se for um fieldArray */}
                              {f.type === "fieldArray" && "fields" in f && Array.isArray(f.fields) && (
                                <div className="ml-5 border-l-2 pl-3 space-y-1 pt-0.5 pb-1">
                                  {f.fields.map((subField, subIdx) => {
                                    const isSubSelected =
                                      selectedFieldPath &&
                                      selectedFieldPath.index === i &&
                                      selectedFieldPath.subIndex === subIdx

                                    return (
                                      <div
                                        key={`sub-${subField.name}-${subIdx}`}
                                        onClick={() => {
                                          setSelectedField(subField)
                                          setSelectedFieldPath({ index: i, subIndex: subIdx })
                                        }}
                                        className={`flex items-center justify-between rounded px-2 py-1 text-[11px] cursor-pointer border ${
                                          isSubSelected
                                            ? "bg-primary/5 border-primary/40 text-primary font-medium"
                                            : "bg-muted/30 border-transparent hover:bg-muted/80"
                                        }`}
                                      >
                                        <div className="flex items-center gap-1.5 truncate">
                                          {getFieldIcon(subField.type)}
                                          <span className="truncate">{(subField as any).label || subField.name}</span>
                                          {(subField as any).required && <span className="text-destructive font-bold">*</span>}
                                        </div>
                                        <div className="flex items-center gap-0.5">
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              moveField(i, "up", subIdx)
                                            }}
                                            disabled={subIdx === 0}
                                            className="p-0.5 hover:bg-muted rounded text-muted-foreground disabled:opacity-30"
                                          >
                                            <ArrowUp className="h-2.5 w-2.5" />
                                          </button>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              moveField(i, "down", subIdx)
                                            }}
                                            disabled={subIdx === f.fields.length - 1}
                                            className="p-0.5 hover:bg-muted rounded text-muted-foreground disabled:opacity-30"
                                          >
                                            <ArrowDown className="h-2.5 w-2.5" />
                                          </button>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              deleteField(i, subIdx)
                                            }}
                                            className="p-0.5 hover:bg-destructive/10 text-destructive rounded"
                                          >
                                            <Trash2 className="h-2.5 w-2.5" />
                                          </button>
                                        </div>
                                      </div>
                                    )
                                  })}
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-6 w-full text-[10px] bg-card border-dashed mt-1"
                                    onClick={() => addSubfield(i)}
                                  >
                                    <Plus className="h-2.5 w-2.5 mr-1" />
                                    Adicionar Sub-campo
                                  </Button>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Formulário de Edição de Propriedades */}
                  {selectedField ? (
                    <div className="rounded-lg border bg-card p-3.5 space-y-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                        <Settings className="h-4 w-4 text-primary" />
                        Edição de Propriedades:{" "}
                        <Badge variant="secondary" className="text-[10px] h-4.5 px-1 py-0 font-mono font-normal">
                          {selectedField.type}
                          {selectedFieldPath?.subIndex !== undefined && " (Subcampo)"}
                        </Badge>
                      </div>

                      {/* Nome do Campo (Database) */}
                      {"name" in selectedField && (
                        <div className="space-y-1">
                          <Label className="text-[11px] font-semibold text-foreground flex items-center gap-1">
                            Nome do Campo / Banco de Dados
                            <span title="Nome identificador único sem espaços, no padrão camelCase.">
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </span>
                          </Label>
                          <Input
                            className="h-8 text-xs font-mono"
                            value={selectedField.name || ""}
                            onChange={(e) => {
                              const rawVal = e.target.value
                              // Sanitização rápida para formato camelCase aceitável
                              const sanitizedVal = rawVal.replace(/[^a-zA-Z0-9_]/g, "")
                              updateFieldProperty("name", sanitizedVal)
                            }}
                          />
                        </div>
                      )}

                      {/* Rótulo (Label) */}
                      {"label" in selectedField && (
                        <div className="space-y-1">
                          <Label className="text-[11px] font-semibold text-foreground">Rótulo Exibido (Label)</Label>
                          <Input
                            className="h-8 text-xs"
                            value={selectedField.label || ""}
                            onChange={(e) => updateFieldProperty("label", e.target.value)}
                          />
                        </div>
                      )}

                      {/* Validação: Obrigatório */}
                      {"required" in selectedField && (
                        <div className="flex items-center justify-between rounded border p-2 bg-muted/20">
                          <div className="space-y-0.5">
                            <Label className="text-[11px] font-semibold text-foreground">Campo Obrigatório?</Label>
                            <p className="text-[9px] text-muted-foreground">Exige preenchimento no formulário</p>
                          </div>
                          <Switch
                            checked={selectedField.required || false}
                            onCheckedChange={(checked) => {
                              updateFieldProperty("required", checked)
                              if (checked && !selectedField.requiredMessage) {
                                updateFieldProperty("requiredMessage", "Este campo é obrigatório")
                              }
                            }}
                          />
                        </div>
                      )}

                      {/* Mensagem de Erro customizada */}
                      {"required" in selectedField && selectedField.required && (
                        <div className="space-y-1">
                          <Label className="text-[11px] font-semibold text-foreground">Mensagem de Erro</Label>
                          <Input
                            className="h-8 text-xs text-destructive bg-destructive/5 border-destructive/25"
                            value={selectedField.requiredMessage || ""}
                            onChange={(e) => updateFieldProperty("requiredMessage", e.target.value)}
                          />
                        </div>
                      )}

                      {/* Configuração Específica do Tipo Boolean */}
                      {selectedField.type === "boolean" && (
                        <div className="space-y-3.5 border-t pt-3">
                          <div className="flex items-center justify-between rounded border p-2 bg-muted/20">
                            <div className="space-y-0.5">
                              <Label className="text-[11px] font-semibold text-foreground">Obrigatório ser VERDADE?</Label>
                              <p className="text-[9px] text-muted-foreground">Termos de uso, políticas, etc.</p>
                            </div>
                            <Switch
                              checked={(selectedField as any).mustBeTrue || false}
                              onCheckedChange={(checked) => {
                                updateFieldProperty("mustBeTrue", checked)
                                if (checked) {
                                  updateFieldProperty("mustBeTrueMessage", "Você precisa aceitar os termos")
                                }
                              }}
                            />
                          </div>

                          {(selectedField as any).mustBeTrue && (
                            <div className="space-y-1">
                              <Label className="text-[11px] font-semibold text-foreground">Mensagem de Validação (True)</Label>
                              <Input
                                className="h-8 text-xs"
                                value={(selectedField as any).mustBeTrueMessage || ""}
                                onChange={(e) => updateFieldProperty("mustBeTrueMessage", e.target.value)}
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Configuração Específica de Pickers (Opções) */}
                      {("options" in selectedField) && (
                        <div className="space-y-2 border-t pt-3">
                          <div className="flex items-center justify-between">
                            <Label className="text-[11px] font-semibold text-foreground">Opções de Seleção</Label>
                            <Button variant="outline" size="sm" className="h-6 text-[10px]" onClick={addOption}>
                              <Plus className="h-3 w-3 mr-1" />
                              Nova Opção
                            </Button>
                          </div>

                          {(!selectedField.options || selectedField.options.length === 0) ? (
                            <p className="text-[10px] text-muted-foreground text-center py-2 border border-dashed rounded">
                              Nenhuma opção cadastrada
                            </p>
                          ) : (
                            <div className="space-y-1.5 max-h-32 overflow-y-auto">
                              {(selectedField.options as FieldOption[]).map((opt, optIdx) => (
                                <div key={`opt-${optIdx}`} className="flex items-center gap-1">
                                  <Input
                                    placeholder="Rótulo (Label)"
                                    className="h-7 text-[10px] flex-1"
                                    value={opt.label || ""}
                                    onChange={(e) => updateOptionProperty(optIdx, "label", e.target.value)}
                                  />
                                  <Input
                                    placeholder="Valor (Value)"
                                    className="h-7 text-[10px] flex-1 font-mono"
                                    value={String(opt.value || "")}
                                    onChange={(e) => updateOptionProperty(optIdx, "value", e.target.value)}
                                  />
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 text-destructive hover:bg-destructive/10"
                                    onClick={() => deleteOption(optIdx)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )}

                          {selectedField.type === "searchPicker" && (
                            <div className="space-y-2 border-t pt-3 mt-2">
                              <div className="flex items-center justify-between rounded border p-2 bg-muted/10">
                                <div className="space-y-0.5">
                                  <Label className="text-[11px] font-semibold text-foreground">Permitir Multisseleção?</Label>
                                  <p className="text-[9px] text-muted-foreground">Retorna array de strings/números</p>
                                </div>
                                <Switch
                                  checked={(selectedField as any).multiSelect || false}
                                  onCheckedChange={(checked) => updateFieldProperty("multiSelect", checked)}
                                />
                              </div>

                              <div className="flex items-center justify-between rounded border p-2 bg-muted/10">
                                <div className="space-y-0.5">
                                  <Label className="text-[11px] font-semibold text-foreground">Permitir Filtro de Busca?</Label>
                                  <p className="text-[9px] text-muted-foreground">Campo de pesquisa interno</p>
                                </div>
                                <Switch
                                  checked={(selectedField as any).searchable !== false}
                                  onCheckedChange={(checked) => updateFieldProperty("searchable", checked)}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Configurações Específicas do Text Field */}
                      {selectedField.type === "text" && (
                        <div className="space-y-3.5 border-t pt-3">
                          <div className="flex items-center justify-between rounded border p-2 bg-muted/20">
                            <div className="space-y-0.5">
                              <Label className="text-[11px] font-semibold text-foreground">Múltiplas Linhas?</Label>
                              <p className="text-[9px] text-muted-foreground">Transforma o input em caixa grande (Textarea)</p>
                            </div>
                            <Switch
                              checked={(selectedField as any).multiline || false}
                              onCheckedChange={(checked) => {
                                updateFieldProperty("multiline", checked)
                                if (checked) {
                                  updateFieldProperty("minHeight", 80)
                                }
                              }}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <Label className="text-[10px] font-semibold text-foreground">Caracteres Máx.</Label>
                              <Input
                                type="number"
                                className="h-7 text-xs"
                                value={(selectedField as any).maxLength || ""}
                                onChange={(e) => updateFieldProperty("maxLength", e.target.value ? parseInt(e.target.value) : undefined)}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-[10px] font-semibold text-foreground">Caracteres Mín.</Label>
                              <Input
                                type="number"
                                className="h-7 text-xs"
                                value={(selectedField as any).minLength || ""}
                                onChange={(e) => updateFieldProperty("minLength", e.target.value ? parseInt(e.target.value) : undefined)}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Configuração de Limite de Linhas em Arrays (fieldArray) */}
                      {selectedField.type === "fieldArray" && (
                        <div className="grid grid-cols-2 gap-2 border-t pt-3">
                          <div className="space-y-1">
                            <Label className="text-[10px] font-semibold text-foreground">Mínimo de Linhas</Label>
                            <Input
                              type="number"
                              className="h-7 text-xs"
                              value={(selectedField as any).minRows !== undefined ? (selectedField as any).minRows : 0}
                              onChange={(e) => updateFieldProperty("minRows", e.target.value ? parseInt(e.target.value) : 0)}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px] font-semibold text-foreground">Máximo de Linhas</Label>
                            <Input
                              type="number"
                              className="h-7 text-xs"
                              value={(selectedField as any).maxRows !== undefined ? (selectedField as any).maxRows : ""}
                              onChange={(e) => updateFieldProperty("maxRows", e.target.value ? parseInt(e.target.value) : undefined)}
                            />
                          </div>
                        </div>
                      )}

                      {/* ============================================================== */}
                      {/* NOVAS FUNCIONALIDADES: APIS DINÂMICAS (optionsSource)          */}
                      {/* ============================================================== */}
                      {(selectedField.type === "picker" || selectedField.type === "searchPicker") && (
                        <div className="space-y-3.5 border-t pt-3.5">
                          <div className="flex items-center justify-between rounded border p-2 bg-muted/20">
                            <div className="space-y-0.5">
                              <Label className="text-[11px] font-semibold text-foreground">Usar API Dinâmica (HTTP)?</Label>
                              <p className="text-[9px] text-muted-foreground">Busca opções remotamente via endpoint</p>
                            </div>
                            <Switch
                              checked={!!(selectedField as any).optionsSource}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  updateFieldProperties({
                                    optionsSource: {
                                      url: "",
                                      valueKey: "id",
                                      labelKey: "name",
                                    },
                                    options: undefined,
                                  })
                                } else {
                                  updateFieldProperties({
                                    optionsSource: undefined,
                                    options: [
                                      { label: "Opção 1", value: "1" },
                                      { label: "Opção 2", value: "2" },
                                    ],
                                  })
                                }
                              }}
                            />
                          </div>

                          {(selectedField as any).optionsSource && (
                            <div className="rounded border bg-muted/5 p-3 space-y-3">
                              <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground">URL da API / Endpoint</Label>
                                <Input
                                  className="h-7 text-xs font-mono"
                                  placeholder="Ex: /api/cidades"
                                  value={(selectedField as any).optionsSource.url || ""}
                                  onChange={(e) => {
                                    const src = { ...(selectedField as any).optionsSource, url: e.target.value }
                                    updateFieldProperty("optionsSource", src)
                                  }}
                                />
                              </div>

                              <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground flex items-center gap-1">
                                  Chave do Array na Resposta (Opcional)
                                  <span className="text-[8px] text-muted-foreground font-sans font-normal">(Ex: results)</span>
                                </Label>
                                <Input
                                  className="h-7 text-xs font-mono"
                                  placeholder="Vazio se a resposta for um array puro"
                                  value={(selectedField as any).optionsSource.resultKey || ""}
                                  onChange={(e) => {
                                    const src = { ...(selectedField as any).optionsSource, resultKey: e.target.value || undefined }
                                    updateFieldProperty("optionsSource", src)
                                  }}
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <Label className="text-[10px] font-semibold text-foreground">Chave do Valor (Value)</Label>
                                  <Input
                                    className="h-7 text-xs"
                                    placeholder="id"
                                    value={(selectedField as any).optionsSource.valueKey || ""}
                                    onChange={(e) => {
                                      const src = { ...(selectedField as any).optionsSource, valueKey: e.target.value }
                                      updateFieldProperty("optionsSource", src)
                                    }}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-[10px] font-semibold text-foreground">Chave da Descrição</Label>
                                  <Input
                                    className="h-7 text-xs"
                                    placeholder="name"
                                    value={(selectedField as any).optionsSource.labelKey || ""}
                                    onChange={(e) => {
                                      const src = { ...(selectedField as any).optionsSource, labelKey: e.target.value }
                                      updateFieldProperty("optionsSource", src)
                                    }}
                                  />
                                </div>
                              </div>

                              {/* Dependência em Cascata */}
                              <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground flex items-center gap-1">Depende do Campo (Cascata)</Label>
                                <Select
                                  value={(selectedField as any).optionsSource.dependsOn || "NONE"}
                                  onValueChange={(val) => {
                                    const src = { 
                                      ...(selectedField as any).optionsSource, 
                                      dependsOn: val === "NONE" ? undefined : val,
                                      queryParam: val === "NONE" ? undefined : val
                                    }
                                    updateFieldProperty("optionsSource", src)
                                  }}
                                >
                                  <SelectTrigger className="h-7 text-xs bg-background">
                                    <SelectValue placeholder="Selecione um campo pai" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="NONE">Nenhum (Independente)</SelectItem>
                                    {fields
                                      .filter((f, idx) => "name" in f && f.name && idx !== selectedFieldPath?.index)
                                      .map((f: any) => (
                                        <SelectItem key={f.name} value={f.name}>
                                          {f.label || f.name} ({f.name})
                                        </SelectItem>
                                      ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              {(selectedField as any).optionsSource.dependsOn && (
                                <div className="space-y-1">
                                  <Label className="text-[10px] font-semibold text-foreground">Parâmetro na API (Query String)</Label>
                                  <Input
                                    className="h-7 text-xs font-mono"
                                    placeholder={(selectedField as any).optionsSource.dependsOn}
                                    value={(selectedField as any).optionsSource.queryParam || ""}
                                    onChange={(e) => {
                                      const src = { ...(selectedField as any).optionsSource, queryParam: e.target.value }
                                      updateFieldProperty("optionsSource", src)
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* ============================================================== */}
                      {/* NOVAS FUNCIONALIDADES: VISIBILIDADE CONDICIONAL (visibleIf)   */}
                      {/* ============================================================== */}
                      {"name" in selectedField && (
                        <div className="space-y-3.5 border-t pt-3.5">
                          <div className="flex items-center justify-between rounded border p-2 bg-muted/20">
                            <div className="space-y-0.5">
                              <Label className="text-[11px] font-semibold text-foreground flex items-center gap-1">Regra de Visibilidade (Condicional)?</Label>
                              <p className="text-[9px] text-muted-foreground">Exibe este campo dependendo de outro</p>
                            </div>
                            <Switch
                              checked={!!(selectedField as any).visibleIf}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  updateFieldProperties({
                                    visibleIf: {
                                      field: "",
                                      operator: "equals",
                                      value: "",
                                    },
                                  })
                                } else {
                                  updateFieldProperties({
                                    visibleIf: undefined,
                                  })
                                }
                              }}
                            />
                          </div>

                          {(selectedField as any).visibleIf && (
                            <div className="rounded border bg-muted/5 p-3 space-y-3">
                              <div className="space-y-1">
                                <Label className="text-[10px] font-semibold text-foreground">Observar o Campo</Label>
                                <Select
                                  value={(selectedField as any).visibleIf.field || ""}
                                  onValueChange={(val) => {
                                    const vif = { ...(selectedField as any).visibleIf, field: val }
                                    updateFieldProperty("visibleIf", vif)
                                  }}
                                >
                                  <SelectTrigger className="h-7 text-xs bg-background">
                                    <SelectValue placeholder="Selecione o campo alvo" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {fields
                                      .filter((f, idx) => "name" in f && f.name && idx !== selectedFieldPath?.index)
                                      .map((f: any) => (
                                        <SelectItem key={f.name} value={f.name}>
                                          {f.label || f.name} ({f.name})
                                        </SelectItem>
                                      ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <Label className="text-[10px] font-semibold text-foreground flex items-center gap-1">Operador</Label>
                                  <Select
                                    value={(selectedField as any).visibleIf.operator || "equals"}
                                    onValueChange={(val: any) => {
                                      const vif = { ...(selectedField as any).visibleIf, operator: val }
                                      updateFieldProperty("visibleIf", vif)
                                    }}
                                  >
                                    <SelectTrigger className="h-7 text-xs bg-background">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="equals">Igual a</SelectItem>
                                      <SelectItem value="notEquals">Diferente de</SelectItem>
                                      <SelectItem value="contains">Contém</SelectItem>
                                      <SelectItem value="greaterThan">Maior que</SelectItem>
                                      <SelectItem value="lessThan">Menor que</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-[10px] font-semibold text-foreground">Valor de Disparo</Label>
                                  <Input
                                    className="h-7 text-xs"
                                    placeholder="Ex: CASADO"
                                    value={(selectedField as any).visibleIf.value || ""}
                                    onChange={(e) => {
                                      const vif = { ...(selectedField as any).visibleIf, value: e.target.value }
                                      updateFieldProperty("visibleIf", vif)
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-xs text-muted-foreground border rounded-lg bg-muted/10">
                      Selecione um campo da estrutura acima para ajustar suas configurações específicas.
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================== */}
              {/* ABA: MODELOS E TEMPLATES                                       */}
              {/* ============================================================== */}
              {activeLeftTab === "templates" && (
                <div className="space-y-3">
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Carregue estruturas de dados complexas para testar a geração automática e relações no Prisma instantaneamente:
                  </p>

                  <button
                    onClick={() => {
                      setFields(TEMPLATE_LEAD_CAPTURE)
                      setSelectedField(null)
                      setSelectedFieldPath(null)
                      setParentModelName("LeadCapture")
                      setSubmittedData(null)
                    }}
                    className="w-full flex items-center justify-between rounded-lg border border-border/80 bg-card p-3 text-left transition-all hover:bg-muted/50 hover:border-primary/40 active:scale-[0.99]"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-xs text-foreground flex items-center gap-1">
                        📋 Contato Simples (Lead)
                      </div>
                      <p className="text-[10px] text-muted-foreground">Formulário leve, sem tabelas acopladas.</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>

                  <button
                    onClick={() => {
                      setFields(TEMPLATE_OS_COMPLETA)
                      setSelectedField(null)
                      setSelectedFieldPath(null)
                      setParentModelName("OrdemServico")
                      setSubmittedData(null)
                    }}
                    className="w-full flex items-center justify-between rounded-lg border border-border/80 bg-card p-3 text-left transition-all hover:bg-muted/50 hover:border-primary/40 active:scale-[0.99]"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-xs text-foreground flex items-center gap-1">
                        🛠️ Ordem de Serviço (Relação 1-N)
                      </div>
                      <p className="text-[10px] text-muted-foreground">Inclui sub-tabela dinâmica de dependentes e enums.</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>

                  <button
                    onClick={() => {
                      setFields(TEMPLATE_PRODUTOS)
                      setSelectedField(null)
                      setSelectedFieldPath(null)
                      setParentModelName("CadastroProduto")
                      setSubmittedData(null)
                    }}
                    className="w-full flex items-center justify-between rounded-lg border border-border/80 bg-card p-3 text-left transition-all hover:bg-muted/50 hover:border-primary/40 active:scale-[0.99]"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-xs text-foreground flex items-center gap-1">
                        📦 Catálogo de Produtos
                      </div>
                      <p className="text-[10px] text-muted-foreground">Tratamento de moedas, estoque, categoria picker.</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>

                  <button
                    onClick={() => {
                      setFields(TEMPLATE_REGRAS_APIS)
                      setSelectedField(null)
                      setSelectedFieldPath(null)
                      setParentModelName("CadastroRegras")
                      setSubmittedData(null)
                    }}
                    className="w-full flex items-center justify-between rounded-lg border border-border/80 bg-card p-3 text-left transition-all hover:bg-muted/50 hover:border-primary/40 active:scale-[0.99]"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-xs text-foreground flex items-center gap-1 font-sans">
                        💡 Regras de Negócio e APIs (Cascata)
                      </div>
                      <p className="text-[10px] text-muted-foreground">Exibe condicionalmente cônjuge e carrega cidades via API.</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>

                  <button
                    onClick={() => {
                      setFields(TEMPLATE_RICK_MORTY)
                      setSelectedField(null)
                      setSelectedFieldPath(null)
                      setParentModelName("UniversoRickMorty")
                      setSubmittedData(null)
                    }}
                    className="w-full flex items-center justify-between rounded-lg border border-border/80 bg-card p-3 text-left transition-all hover:bg-muted/50 hover:border-primary/40 active:scale-[0.99]"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-xs text-foreground flex items-center gap-1 font-sans">
                        🛸 Rick and Morty Live (API Real)
                      </div>
                      <p className="text-[10px] text-muted-foreground">Busca personagens reais da API remota via HTTPS e exibe visibilidade condicional.</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ============================================================== */}
      {/* PAINEL DIREITO: OUTPUTS E PREVIEW                              */}
      {/* ============================================================== */}
      <div className="flex-1 space-y-4">
        <Card className="border-border/60 shadow-lg">
          <CardHeader className="border-b bg-muted/40 py-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-lg">Workspace Fullstack</CardTitle>
                <CardDescription>Visualize o formulário dinâmico e exporte códigos do banco</CardDescription>
              </div>

              {/* Seletor de visualização direita */}
              <div className="flex rounded-md border bg-background p-0.5">
                <button
                  onClick={() => setActiveRightTab("preview")}
                  className={`flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-medium transition-all ${
                    activeRightTab === "preview" ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview Form
                </button>
                <button
                  onClick={() => setActiveRightTab("prisma")}
                  className={`flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-medium transition-all ${
                    activeRightTab === "prisma" ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Database className="h-3.5 w-3.5" />
                  Schema Prisma
                </button>
                <button
                  onClick={() => setActiveRightTab("backend")}
                  className={`flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-medium transition-all ${
                    activeRightTab === "backend" ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  Back-end API
                </button>
                <button
                  onClick={() => {
                    setActiveRightTab("metadata")
                    setJsonInput(JSON.stringify(fields, null, 2))
                    setJsonError(null)
                  }}
                  className={`flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-medium transition-all ${
                    activeRightTab === "metadata" ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FileCode className="h-3.5 w-3.5" />
                  JSON Metadados
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {/* ============================================================== */}
            {/* TELA: LIVE FORM PREVIEW                                        */}
            {/* ============================================================== */}
            {activeRightTab === "preview" && (
              <div className="space-y-6">
                <div className="rounded-lg border border-border/80 bg-background/50 p-6 shadow-inner">
                  {/* Re-montagem inteligente baseada na estrutura lógica dos campos para preservar o estado de inputs e APIs */}
                  <Form
                    key={formStructureKey}
                    fields={fields}
                    onSubmit={(data) => setSubmittedData(data)}
                    submitLabel="Enviar Dados de Teste"
                    showSubmitButton={true}
                    showRequiredIndicator={true}
                  />
                </div>

                {submittedData && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                        <Check className="h-4 w-4" />
                        Submissão Validada com Sucesso (Payload Front-end)
                      </div>
                      <Button variant="ghost" size="sm" className="h-6 text-[10px]" onClick={() => setSubmittedData(null)}>
                        Limpar
                      </Button>
                    </div>
                    <pre className="max-h-48 overflow-y-auto rounded bg-background p-2.5 font-mono text-[10px] text-foreground leading-normal border shadow-inner">
                      {JSON.stringify(submittedData, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* TELA: SCHEMA PRISMA                                            */}
            {/* ============================================================== */}
            {activeRightTab === "prisma" && (
              <div className="space-y-4">
                {/* Painel de Opções Prisma */}
                <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-4">
                  <div className="space-y-1">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Banco de Dados</Label>
                    <Select value={dbDialect} onValueChange={(val: any) => setDbDialect(val)}>
                      <SelectTrigger className="h-8 text-xs bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sqlite">SQLite</SelectItem>
                        <SelectItem value="postgresql">PostgreSQL</SelectItem>
                        <SelectItem value="mysql">MySQL</SelectItem>
                        <SelectItem value="mongodb">MongoDB</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Nome da Tabela Pai</Label>
                    <Input
                      className="h-8 text-xs"
                      value={parentModelName}
                      onChange={(e) => setParentModelName(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Formato do ID</Label>
                    <Select value={idType} onValueChange={(val: any) => setIdType(val)} disabled={dbDialect === "mongodb"}>
                      <SelectTrigger className="h-8 text-xs bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="uuid">String UUID</SelectItem>
                        <SelectItem value="cuid">String CUID</SelectItem>
                        <SelectItem value="autoincrement">Int Autoincrement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1 flex flex-col justify-end">
                    <div className="flex items-center justify-between rounded border h-8 px-2 bg-background">
                      <Label className="text-[10px] font-semibold text-muted-foreground">Gerar Enums</Label>
                      <Switch checked={generateEnums} onCheckedChange={setGenerateEnums} />
                    </div>
                  </div>
                </div>

                {/* Exibição do Código */}
                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute right-3 top-3 h-8 text-[11px] bg-background/80 backdrop-blur"
                    onClick={() => triggerCopy(prismaSchema, "prisma")}
                  >
                    {copied === "prisma" ? (
                      <>
                        <Check className="h-3.5 w-3.5 mr-1 text-emerald-500" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 mr-1" />
                        Copiar Schema
                      </>
                    )}
                  </Button>

                  <pre className="max-h-[60vh] overflow-y-auto rounded-lg border bg-muted/40 p-4 font-mono text-[11px] text-foreground leading-relaxed shadow-inner">
                    {prismaSchema}
                  </pre>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TELA: BACKEND CONTROLLER                                       */}
            {/* ============================================================== */}
            {activeRightTab === "backend" && (
              <div className="space-y-4">
                <div className="rounded-lg border bg-blue-500/5 p-4 text-[11px] text-blue-600 flex items-start gap-2 border-blue-500/25">
                  <Sparkles className="h-4 w-4 shrink-0 text-blue-500 mt-0.5" />
                  <p className="leading-relaxed">
                    Esta rota API está pronta para rodar no seu servidor Next.js. Ela integra a validação <strong>Zod</strong> de metadados, cria os registros e sub-tabelas automaticamente com o <strong>Prisma Client</strong> em uma transação segura, garantindo integridade de banco de ponta a ponta.
                  </p>
                </div>

                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute right-3 top-3 h-8 text-[11px] bg-background/80 backdrop-blur"
                    onClick={() => triggerCopy(backendController, "backend")}
                  >
                    {copied === "backend" ? (
                      <>
                        <Check className="h-3.5 w-3.5 mr-1 text-emerald-500" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 mr-1" />
                        Copiar Rota API
                      </>
                    )}
                  </Button>

                  <pre className="max-h-[60vh] overflow-y-auto rounded-lg border bg-muted/40 p-4 font-mono text-[11px] text-foreground leading-relaxed shadow-inner">
                    {backendController}
                  </pre>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TELA: METADADOS JSON                                           */}
            {/* ============================================================== */}
            {activeRightTab === "metadata" && (
              <div className="space-y-4">
                <div className="rounded-lg border bg-muted/20 p-4 space-y-3">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    Edição / Visualização de Metadados Brutos (JSON)
                    <Badge variant="secondary" className="font-mono text-[9px] font-normal px-1 py-0 h-4 bg-muted/65">
                      FieldDef[]
                    </Badge>
                  </Label>
                  <Textarea
                    className="font-mono text-[10px] leading-normal h-80 focus-visible:ring-primary shadow-inner"
                    value={jsonInput}
                    onChange={(e) => {
                      setJsonInput(e.target.value)
                      setJsonError(null)
                    }}
                  />

                  {jsonError && <p className="text-[10px] text-destructive font-semibold">⚠️ Erro: {jsonError}</p>}

                  <div className="flex gap-2">
                    <Button size="sm" className="h-8 text-xs font-semibold" onClick={handleLoadJson}>
                      ⚡ Carregar e Renderizar Metadados
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs font-semibold"
                      onClick={() => triggerCopy(jsonInput, "json")}
                    >
                      {copied === "json" ? "Copiado!" : "Copiar JSON"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
