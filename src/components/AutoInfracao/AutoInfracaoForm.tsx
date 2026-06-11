// ============================================================
// AutoInfracaoForm — Formulário de Auto de Infração / Notificação
//
// Migração do componente React Native (AutoInfracao) para Web
// utilizando o FormWeb com campos normais e condicionais (visibleIf).
//
// Toda a lógica de campos dinâmicos que no RN era gerenciada por
// múltiplos useState foi convertida para o sistema declarativo
// do FormWeb com visibleIf e onChange.
// ============================================================

import { useRef, useMemo, useCallback } from "react"
import Form from "@/components/Form/FormWeb"
import type { FieldDef, FormRef } from "@/components/Form/types"
import { bairros } from "./bairros-data"
import {
  tipoDocumentoOptions,
  tipoPrazoOptions,
  penalidadesOptions,
  tipoValorMultaOptions,
  medidasAdministrativasOptions,
  tipoAdvertenciaOptions,
  tipoTermoApreensaoOptions,
  tipoEmbargoOptions,
  tipoInterdicaoOptions,
} from "./form-options"

/** Converte número romano (I, II, III, IV...) para inteiro. */
function converterRomano(romano: string): number {
  const valores: Record<string, number> = { I: 1, V: 5, X: 10 }
  let total = 0
  for (let i = 0; i < romano.length; i++) {
    const atual = valores[romano[i]] ?? 0
    const proximo = valores[romano[i + 1]] ?? 0
    if (proximo && atual < proximo) {
      total -= atual
    } else {
      total += atual
    }
  }
  return total
}

/** Ordena opções de GEREFI: "NÃO SE APLICA" no topo, depois por numeral romano. */
function sortGerefiOptions(options: { label: string; value: string | number }[]) {
  return [...options].sort((a, b) => {
    if (a.label.includes("NÃO SE APLICA")) return -1
    if (b.label.includes("NÃO SE APLICA")) return 1

    const romanoA = a.label.match(/GEREFI ([IVX]+)/)?.[1]
    const romanoB = b.label.match(/GEREFI ([IVX]+)/)?.[1]

    if (romanoA && romanoB) {
      return converterRomano(romanoA) - converterRomano(romanoB)
    }

    return a.label.localeCompare(b.label, "pt-BR")
  })
}

/** Ordena opções de Grupo de Ocorrência numericamente (ex: "3.10" < "15.21"). */
function sortGrupoOcorrenciaOptions(
  options: { label: string; value: string | number; sortKey: string }[]
) {
  return [...options].sort((a, b) => {
    const matchA = a.sortKey.match(/^([\d.]+)/)
    const matchB = b.sortKey.match(/^([\d.]+)/)

    if (!matchA || !matchB) {
      return a.sortKey.localeCompare(b.sortKey, "pt-BR")
    }

    const partesA = matchA[0].split(".").map((n) => parseInt(n, 10) || 0)
    const partesB = matchB[0].split(".").map((n) => parseInt(n, 10) || 0)

    const maxLen = Math.max(partesA.length, partesB.length)
    for (let i = 0; i < maxLen; i++) {
      const numA = partesA[i] || 0
      const numB = partesB[i] || 0
      if (numA !== numB) return numA - numB
    }

    return 0
  })
}

// ─── Tipos das props ────────────────────────────────────────────────────────

interface CnaeItem {
  id: number | string
  descricao: string
  codigo: string
}

interface GerefiItem {
  id: number | string
  nome: string
  sigla?: string
}

interface GrupoOcorrenciaItem {
  id: number | string
  nome: string
  descricao: string
}

export interface AutoInfracaoFormProps {
  /** Dados iniciais para preencher o formulário (modo edição) */
  initialData?: Record<string, unknown> | null
  /** Tipo de documento pré-selecionado (bloqueia edição do campo) */
  tipoDocumentoFixo?: string | null
  /** Lista de CNAEs vindos da API */
  cnaesData?: CnaeItem[]
  /** Lista de GEREFIs vindos da API */
  gerefiData?: GerefiItem[]
  /** Lista de Grupos de Ocorrência vindos da API */
  gruposOcorrenciaData?: GrupoOcorrenciaItem[]
  /** Callback ao submeter o formulário */
  onSubmit?: (data: Record<string, unknown>) => void
  /** Loading state */
  isLoading?: boolean
}

// ─── Componente Principal ───────────────────────────────────────────────────

export default function AutoInfracaoForm({
  initialData = null,
  tipoDocumentoFixo = null,
  cnaesData = [],
  gerefiData = [],
  gruposOcorrenciaData = [],
  onSubmit,
  isLoading = false,
}: AutoInfracaoFormProps) {
  const formRef = useRef<FormRef>(null)

  // ─── Opções dinâmicas (memoizadas) ──────────────────────────────────────

  const cnaesOptions = useMemo(
    () =>
      cnaesData.map(({ id, descricao, codigo }) => ({
        label: `${codigo} - ${descricao}`,
        value: id,
      })),
    [cnaesData]
  )

  const gerefiOptions = useMemo(
    () =>
      sortGerefiOptions(
        gerefiData.map(({ id, nome, sigla }) => ({
          label: sigla ? `${sigla} - ${nome}` : nome,
          value: id,
        }))
      ),
    [gerefiData]
  )

  const grupoOcorrenciaOptions = useMemo(
    () =>
      sortGrupoOcorrenciaOptions(
        gruposOcorrenciaData
          .filter(({ nome }) => {
            const numero = nome.split(" ")[0]
            return !numero.trim().endsWith(".0")
          })
          .map(({ id, nome, descricao }) => ({
            label: `${nome} - ${descricao}`,
            value: id,
            sortKey: nome,
          }))
      ),
    [gruposOcorrenciaData]
  )

  // ─── Handler de submit ──────────────────────────────────────────────────

  const handleSubmit = useCallback(
    (data: Record<string, unknown>) => {
      console.log("[AutoInfracaoForm] Dados do formulário:", data)
      onSubmit?.(data)
    },
    [onSubmit]
  )

  // ─── Definição dos campos ───────────────────────────────────────────────
  // A grande sacada aqui é usar o `visibleIf` do FormWeb para substituir
  // toda a lógica de useState condicional que existia no RN.
  //
  // Cadeia de dependências:
  //   tipo_documento → {Notificação: prazo, Auto: penalidades}
  //   penalidades_previstas → {multa: tipo_valor_multa → valor_multa...}
  //   preenchimento_termo → medidas_administrativas → {sub-campos por medida}
  //   medidas_administrativas contém X → campos de X aparecem
  //   tipo_interdicao = "outros" → campo especificar

  const fields: FieldDef[] = useMemo(
    () => [
      // ═══════════════════════════════════════════════════════════════════
      // SEÇÃO: Tipo de Documento
      // ═══════════════════════════════════════════════════════════════════
      {
        type: "label" as const,
        label: "📋 Identificação do Documento",
        className: "text-lg font-bold border-b pb-2 mb-2",
      },
      {
        name: "tipo_documento",
        label: "Tipo de Documento",
        type: "searchPicker" as const,
        required: true,
        editable: !tipoDocumentoFixo,
        searchable: false,
        placeholder: tipoDocumentoFixo || "Selecione um tipo de documento",
        requiredMessage: "Por favor, selecione um tipo de documento",
        options: tipoDocumentoOptions,
        defaultValue: tipoDocumentoFixo || undefined,
      },

      // ═══════════════════════════════════════════════════════════════════
      // SEÇÃO: Data e Situação
      // ═══════════════════════════════════════════════════════════════════
      {
        name: "data_hora",
        label: "Data / Hora da Fiscalização",
        type: "datetime" as const,
        required: true,
        noFutureDate: true,
      },
      {
        name: "descricao",
        label: "Situação Constatada",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 300,
      },

      // ═══════════════════════════════════════════════════════════════════
      // SEÇÃO: Endereço do Local da Infração
      // ═══════════════════════════════════════════════════════════════════
      {
        type: "label" as const,
        label: "📍 Endereço do Local da Infração",
        className: "text-lg font-bold border-b pb-2 mb-2 mt-4",
      },
      {
        name: "logradouro",
        label: "Endereço",
        type: "text" as const,
        required: false,
        placeholder: "Rua, Avenida, etc.",
      },
      {
        name: "numero",
        label: "Número",
        type: "text" as const,
        required: false,
        placeholder: "Ex: 123 ou S/N",
      },
      {
        name: "bairro",
        label: "Bairro",
        type: "searchPicker" as const,
        required: false,
        searchable: true,
        searchPlaceholder: "Buscar bairro...",
        placeholder: "Selecione um bairro",
        requiredMessage: "Por favor, selecione um bairro",
        options: bairros,
      },
      {
        name: "complemento",
        label: "Complemento",
        type: "text" as const,
        required: false,
        placeholder: "Apto, Bloco, etc.",
      },

      // ═══════════════════════════════════════════════════════════════════
      // SEÇÃO: Dados da Fiscalização
      // ═══════════════════════════════════════════════════════════════════
      {
        type: "label" as const,
        label: "🏢 Dados da Fiscalização",
        className: "text-lg font-bold border-b pb-2 mb-2 mt-4",
      },
      {
        name: "atividade_economica",
        label: "Atividade Econômica",
        type: "searchPicker" as const,
        required: true,
        searchable: true,
        searchPlaceholder: "Buscar atividade econômica...",
        placeholder: "Selecione uma atividade econômica",
        requiredMessage: "Por favor, selecione uma atividade econômica",
        options: cnaesOptions,
      },
      {
        name: "gerefi_id",
        label: "Gerência (GEREFI)",
        type: "searchPicker" as const,
        required: true,
        searchable: true,
        searchPlaceholder: "Buscar gerência...",
        placeholder: "Selecione uma gerência",
        requiredMessage: "Por favor, selecione uma gerência",
        options: gerefiOptions,
      },
      {
        name: "grupo_ocorrencia_id",
        label: "Grupo de Ocorrência",
        type: "searchPicker" as const,
        required: true,
        searchable: true,
        searchPlaceholder: "Buscar grupo de ocorrência...",
        placeholder: "Selecione um grupo de ocorrência",
        requiredMessage: "Por favor, selecione um grupo de ocorrência",
        options: grupoOcorrenciaOptions,
      },

      // ═══════════════════════════════════════════════════════════════════
      // SEÇÃO: Campos CONDICIONAIS para Notificação
      // (visíveis quando tipo_documento === "Notificação")
      // ═══════════════════════════════════════════════════════════════════
      {
        type: "label" as const,
        label: "⏳ Prazo para Regularização",
        className: "text-base font-semibold border-b pb-1 mb-2 mt-4 text-amber-700",
        visibleIf: { field: "tipo_documento", operator: "equals", value: "Notificação" },
      },
      {
        name: "tipo_prazo_regularizacao",
        label: "Tipo de Prazo para Regularização",
        type: "searchPicker" as const,
        required: true,
        searchable: false,
        placeholder: "Selecione o tipo de prazo",
        requiredMessage: "Por favor, selecione o tipo de prazo para regularização",
        options: tipoPrazoOptions,
        visibleIf: { field: "tipo_documento", operator: "equals", value: "Notificação" },
      },
      {
        name: "prazo_regularizacao",
        label: "Prazo para Regularização (em dias)",
        type: "number" as const,
        required: true,
        min: 1,
        minMessage: "O prazo deve ser de pelo menos 1 dia",
        placeholder: "Ex: 30",
        visibleIf: { field: "tipo_documento", operator: "equals", value: "Notificação" },
      },

      // ═══════════════════════════════════════════════════════════════════
      // SEÇÃO: Campos CONDICIONAIS para Auto de Infração
      // (visíveis quando tipo_documento === "Auto de Infração")
      // ═══════════════════════════════════════════════════════════════════
      {
        type: "label" as const,
        label: "⚖️ Penalidades e Prazos de Defesa",
        className: "text-base font-semibold border-b pb-1 mb-2 mt-4 text-red-700",
        visibleIf: { field: "tipo_documento", operator: "equals", value: "Auto de Infração" },
      },
      {
        name: "penalidades_previstas",
        label: "Penalidade(s) Prevista(s) para esta(s) Infração(ões)",
        type: "searchPicker" as const,
        required: true,
        searchable: true,
        searchPlaceholder: "Buscar penalidades previstas...",
        placeholder: "Selecione uma ou mais penalidades",
        requiredMessage: "Por favor, selecione ao menos uma penalidade",
        multiSelect: true,
        options: penalidadesOptions,
        visibleIf: { field: "tipo_documento", operator: "equals", value: "Auto de Infração" },
      },

      // ── Campos de Multa (quando penalidades_previstas contém "multa_no_valor_de") ──
      {
        name: "tipo_valor_multa",
        label: "Tipo de Valor de Multa",
        type: "searchPicker" as const,
        required: true,
        searchable: false,
        placeholder: "Selecione o tipo de valor de multa",
        requiredMessage: "Por favor, selecione o tipo de valor de multa",
        options: tipoValorMultaOptions,
        visibleIf: { field: "penalidades_previstas", operator: "contains", value: "multa_no_valor_de" },
      },
      {
        name: "valor_multa",
        label: "Valor da Multa (R$)",
        type: "currency" as const,
        required: true,
        visibleIf: { field: "tipo_valor_multa", operator: "equals", value: "valor_de" },
      },
      {
        name: "valor_multa_ate",
        label: "Até o Valor de (R$)",
        type: "currency" as const,
        required: true,
        visibleIf: { field: "tipo_valor_multa", operator: "equals", value: "ate_valor_de" },
      },
      {
        name: "valor_multa_inicial",
        label: "Valor Inicial da Multa (R$)",
        type: "currency" as const,
        required: true,
        visibleIf: { field: "tipo_valor_multa", operator: "equals", value: "intervalo" },
      },
      {
        name: "valor_multa_final",
        label: "Valor Final da Multa (R$)",
        type: "currency" as const,
        required: true,
        visibleIf: { field: "tipo_valor_multa", operator: "equals", value: "intervalo" },
      },

      // ── Multa Diária (quando penalidades_previstas contém "multa_diaria") ──
      {
        name: "valor_multa_diaria_penalidade",
        label: "Valor da Multa Diária (R$)",
        type: "currency" as const,
        required: true,
        visibleIf: { field: "penalidades_previstas", operator: "contains", value: "multa_diaria" },
      },

      // ── Outras Penalidades (quando penalidades_previstas contém "outras") ──
      {
        name: "descricao_outras_penalidades",
        label: "Especificar outra(s) penalidade(s)",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 100,
        visibleIf: { field: "penalidades_previstas", operator: "contains", value: "outras" },
      },

      // ── Prazo de Defesa (Auto de Infração) ──
      {
        name: "tipo_prazo_defesa",
        label: "Tipo de Prazo de Defesa",
        type: "searchPicker" as const,
        required: true,
        searchable: false,
        placeholder: "Selecione o tipo de prazo",
        requiredMessage: "Por favor, selecione o tipo de prazo de defesa",
        options: tipoPrazoOptions,
        visibleIf: { field: "tipo_documento", operator: "equals", value: "Auto de Infração" },
      },
      {
        name: "prazo_defesa",
        label: "Prazo de Defesa (em dias)",
        type: "number" as const,
        required: true,
        min: 1,
        minMessage: "O prazo deve ser de pelo menos 1 dia",
        placeholder: "Ex: 15",
        visibleIf: { field: "tipo_documento", operator: "equals", value: "Auto de Infração" },
      },

      // ═══════════════════════════════════════════════════════════════════
      // SEÇÃO: Preenchimento de Termo
      // ═══════════════════════════════════════════════════════════════════
      {
        type: "label" as const,
        label: "📄 Termo",
        className: "text-lg font-bold border-b pb-2 mb-2 mt-4",
      },
      {
        name: "preenchimento_termo",
        label: "Preenchimento de termo de?",
        type: "boolean" as const,
        required: true,
        defaultValue: false,
      },

      // ── Medidas Administrativas (visível quando preenchimento_termo === true) ──
      {
        name: "medidas_administrativas",
        label: "Medidas Administrativas",
        type: "searchPicker" as const,
        required: true,
        searchable: true,
        searchPlaceholder: "Buscar medidas administrativas...",
        placeholder: "Selecione uma medida administrativa",
        requiredMessage: "Por favor, selecione uma medida administrativa",
        multiSelect: true,
        options: medidasAdministrativasOptions,
        visibleIf: { field: "preenchimento_termo", operator: "equals", value: true },
      },

      // ═══════════════════════════════════════════════════════════════════
      // Sub-campos de Medidas Administrativas (cascata condicional)
      // Cada bloco aparece quando medidas_administrativas contém o valor
      // ═══════════════════════════════════════════════════════════════════

      // ── Multa Diária (medida) ─────────────────────────────────────────
      {
        name: "valor_multa_diaria",
        label: "Valor da multa diária (R$)",
        type: "currency" as const,
        required: true,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "multa diária" },
      },

      // ── Advertência ───────────────────────────────────────────────────
      {
        type: "label" as const,
        label: "⚠️ Dados de Advertência",
        className: "text-sm font-semibold text-amber-600 mt-3",
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "advertência" },
      },
      {
        name: "tipo_advertencia",
        label: "Tipo de advertência",
        type: "picker" as const,
        required: true,
        options: tipoAdvertenciaOptions,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "advertência" },
      },
      {
        name: "artigo_infrigido",
        label: "Advertência - especificar artigo infringido",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 100,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "advertência" },
      },
      {
        name: "prazo_dias_advertencia",
        label: "Advertência - especificar prazo concedido em dias úteis",
        type: "number" as const,
        required: true,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "advertência" },
      },

      // ── Apreensão ─────────────────────────────────────────────────────
      {
        type: "label" as const,
        label: "📦 Dados de Apreensão",
        className: "text-sm font-semibold text-orange-600 mt-3",
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "apreensão" },
      },
      {
        name: "tipo_termo_apreensao",
        label: "Tipo de Termo de Apreensão",
        type: "searchPicker" as const,
        required: true,
        searchable: false,
        searchPlaceholder: "Buscar tipo de termo de apreensão...",
        placeholder: "Selecione um tipo de termo de apreensão",
        requiredMessage: "Por favor, selecione um tipo de termo de apreensão",
        options: tipoTermoApreensaoOptions,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "apreensão" },
      },
      {
        name: "especificar_outros_termos_de_apreensao",
        label: "Especificar outros termos de apreensão",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 100,
        visibleIf: { field: "tipo_termo_apreensao", operator: "equals", value: "outros" },
      },

      // ── Demolição ─────────────────────────────────────────────────────
      {
        name: "descricao_demolicao",
        label: "Especificar a construção (termo de demolição)",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 100,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "demolição" },
      },

      // ── Desfazimento ──────────────────────────────────────────────────
      {
        name: "termo_desfazimento",
        label: "Especificar a estrutura, material ou equipamento (termo de desfazimento)",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 100,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "desfazimento" },
      },

      // ── Embargo ───────────────────────────────────────────────────────
      {
        name: "tipo_embargo",
        label: "Tipo de embargo",
        type: "searchPicker" as const,
        required: true,
        searchable: false,
        placeholder: "Selecione um tipo de embargo",
        requiredMessage: "Por favor, selecione um tipo de embargo",
        options: tipoEmbargoOptions,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "embargo" },
      },

      // ── Desembargo ────────────────────────────────────────────────────
      {
        name: "tipo_desembargo",
        label: "Tipo de desembargo",
        type: "searchPicker" as const,
        required: true,
        searchable: false,
        placeholder: "Selecione um tipo de desembargo",
        requiredMessage: "Por favor, selecione um tipo de desembargo",
        options: tipoEmbargoOptions, // Mesmas opções que embargo
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "desembargo" },
      },

      // ── Inutilização ──────────────────────────────────────────────────
      {
        name: "descricao_inutilizacao",
        label: "Especificar o que será inutilizado",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 100,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "inutilização" },
      },

      // ── Interdição ────────────────────────────────────────────────────
      {
        type: "label" as const,
        label: "🚫 Dados de Interdição",
        className: "text-sm font-semibold text-red-600 mt-3",
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "interdição" },
      },
      {
        name: "tipo_interdicao",
        label: "Tipo de Interdição",
        type: "searchPicker" as const,
        required: true,
        searchable: false,
        placeholder: "Selecione um tipo de interdição",
        requiredMessage: "Por favor, selecione um tipo de interdição",
        options: tipoInterdicaoOptions,
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "interdição" },
      },
      {
        name: "especificar_outros_interdicao",
        label: "Especificar outros tipos de interdição",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 100,
        visibleIf: { field: "tipo_interdicao", operator: "equals", value: "outros" },
      },

      // ── Desinterdição ─────────────────────────────────────────────────
      {
        type: "label" as const,
        label: "✅ Dados de Desinterdição",
        className: "text-sm font-semibold text-green-600 mt-3",
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "desinterdição" },
      },
      {
        name: "tipo_desinterditacao",
        label: "Tipo de Desinterdição",
        type: "searchPicker" as const,
        required: true,
        searchable: false,
        placeholder: "Selecione um tipo de desinterdição",
        requiredMessage: "Por favor, selecione um tipo de desinterdição",
        options: tipoInterdicaoOptions, // Mesmas opções que interdição
        visibleIf: { field: "medidas_administrativas", operator: "contains", value: "desinterdição" },
      },
      {
        name: "especificar_outros_desinterditacao",
        label: "Especificar outros tipos de desinterdição",
        type: "text" as const,
        required: true,
        multiline: true,
        minHeight: 100,
        visibleIf: { field: "tipo_desinterditacao", operator: "equals", value: "outros" },
      },
    ],
    [cnaesOptions, gerefiOptions, grupoOcorrenciaOptions, tipoDocumentoFixo]
  )

  // ─── Render ───────────────────────────────────────────────────────────

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Auto de Infração / Notificação
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Preencha os dados abaixo para gerar o documento fiscal.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <Form
          ref={formRef}
          fields={fields}
          data={initialData}
          onSubmit={handleSubmit}
          submitLabel="Salvar Documento"
          isLoading={isLoading}
          validationMode="onSubmit"
        />
      </div>
    </div>
  )
}
