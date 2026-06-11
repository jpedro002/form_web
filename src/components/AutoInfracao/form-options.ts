/**
 * Opções estáticas usadas nos campos do formulário de Auto de Infração / Notificação.
 * Extraído para manter o componente principal limpo.
 */

// ─── Tipo de Documento ──────────────────────────────────────────────────────
export const tipoDocumentoOptions = [
  { label: "Notificação", value: "Notificação" },
  { label: "Auto de Infração", value: "Auto de Infração" },
]

// ─── Tipo de Prazo ──────────────────────────────────────────────────────────
export const tipoPrazoOptions = [
  { label: "Dias úteis", value: "dias_uteis" },
  { label: "Dias corridos", value: "dias_corridos" },
]

// ─── Penalidades Previstas ──────────────────────────────────────────────────
export const penalidadesOptions = [
  { label: "Advertência", value: "advertencia" },
  { label: "Apreensão de bens ou mercadorias", value: "apreensao_bens_mercadorias" },
  { label: "Cancelamento de concessão/autorização", value: "cancelamento_concessao" },
  { label: "Cassação de licença/registro/credenciamento/alvará/permissão", value: "cassacao_licenca" },
  { label: "Desfazimento de obra ou estrutura ou demolição", value: "desfazimento_obra" },
  { label: "Embargo de obra ou atividade", value: "embargo_obra_atividade" },
  { label: "Imposição de mensagem retificadora ou de contrapropaganda", value: "imposicao_mensagem_retificadora" },
  { label: "Interdição", value: "interdicao" },
  { label: "Inutilização de produto", value: "inutilizacao_produto" },
  { label: "Multa", value: "multa_no_valor_de" },
  { label: "Multa diária", value: "multa_diaria" },
  { label: "Outra(s)", value: "outras" },
  { label: "Perda do bem, veículo ou equipamento", value: "perda_bem_veiculo_equipamento" },
  { label: "Proibição de contratar com a administração pública municipal", value: "proibicao_contratar_administracao_publica" },
  { label: "Reconstituição", value: "reconstituicao" },
  { label: "Remoção", value: "remocao" },
  { label: "Reparação", value: "reparacao" },
  { label: "Reposição", value: "reposicao" },
  { label: "Suspensão de atividade", value: "suspensao_atividade" },
  { label: "Suspensão de propaganda e publicidade", value: "suspensao_propaganda" },
  { label: "Suspensão de vendas e/ou fabricação e/ou fornecimento de produtos e/ou serviços", value: "suspensao_vendas" },
]

// ─── Tipo de Valor de Multa ─────────────────────────────────────────────────
export const tipoValorMultaOptions = [
  { label: "Valor de", value: "valor_de" },
  { label: "A definir", value: "a_definir" },
  { label: "Até valor de", value: "ate_valor_de" },
  { label: "Intervalo", value: "intervalo" },
]

// ─── Medidas Administrativas ────────────────────────────────────────────────
export const medidasAdministrativasOptions = [
  { label: "Advertência", value: "advertência" },
  { label: "Apreensão", value: "apreensão" },
  { label: "Demolição", value: "demolição" },
  { label: "Desembargo", value: "desembargo" },
  { label: "Desfazimento", value: "desfazimento" },
  { label: "Desinterdição", value: "desinterdição" },
  { label: "Embargo", value: "embargo" },
  { label: "Interdição", value: "interdição" },
  { label: "Inutilização", value: "inutilização" },
  { label: "Multa diária", value: "multa diária" },
]

// ─── Tipo de Advertência ────────────────────────────────────────────────────
export const tipoAdvertenciaOptions = [
  { label: "Infração leve", value: "infracao_leve" },
  { label: "Infração média", value: "infracao_media" },
]

// ─── Tipo de Termo de Apreensão ─────────────────────────────────────────────
export const tipoTermoApreensaoOptions = [
  { label: "Alimentos (alimentos, bebidas, insumos, etc.)", value: "alimentos" },
  { label: "Cosméticos (produtos, insumos, etc.)", value: "cosmeticos" },
  { label: "Equipamentos ou insumos - Saúde", value: "equipamentos_saude" },
  { label: "Equipamentos Sonoros", value: "equipamentos_sonoros" },
  { label: "Materiais (mesas, cadeiras, barraca, carrinho, placas, etc.)", value: "materiais" },
  { label: "Produtos de origem animal", value: "produtos_origem_animal" },
  { label: "Medicamentos", value: "medicamentos" },
  { label: "Saneantes (produtos, insumos, etc.)", value: "saneantes" },
  { label: "Outros", value: "outros" },
]

// ─── Tipo de Embargo / Desembargo ───────────────────────────────────────────
export const tipoEmbargoOptions = [
  { label: "Obra", value: "obra" },
  { label: "Reforma", value: "reforma" },
]

// ─── Tipo de Interdição / Desinterdição ─────────────────────────────────────
export const tipoInterdicaoOptions = [
  { label: "Estabelecimento total", value: "estabelecimento_total" },
  { label: "Estabelecimento parcial", value: "estabelecimento_parcial" },
  { label: "Atividade desenvolvida", value: "atividade_desenvolvida" },
  { label: "Equipamento", value: "equipamento" },
  { label: "Produtos", value: "produtos" },
  { label: "Outros", value: "outros" },
]
