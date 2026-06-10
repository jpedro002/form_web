# Documentação Técnica: Componente FormWeb

O `FormWeb` é um componente de formulário dinâmico e tipado, projetado para aplicações Web. Ele integra o **React Hook Form** para gerenciamento de estado, **Zod** para validação robusta e componentes visuais do **Shadcn/ui** para uma interface limpa e acessível.

---

## 🚀 Principais Recursos
1. **Geração Dinâmica de Schema**: Constrói automaticamente validações do Zod a partir das definições dos campos.
2. **Tipagem Estrita**: Usa uniões discriminadas (`FieldDef`) para oferecer autocompletação precisa e prevenção de erros em tempo de compilação.
3. **Acessibilidade Nativa (A11y)**: Adiciona atributos `aria-invalid`, `aria-describedby`, alertas dinâmicos e leitores de tela compatíveis.
4. **Scroll Automático de Erro**: Rola automaticamente a tela de forma suave até o primeiro campo inválido após tentativa de submit malsucedida.
5. **Controles Imperativos (Ref)**: Expõe funções essenciais do formulário (`reset`, `setValue`, `watch`, `getValues`) via React Ref.
6. **Visibilidade Condicional**: Permite ocultar ou exibir campos dinamicamente com base no valor de outros campos (`visibleIf`).

---

## ⚙️ Props do Componente (`FormProps`)

| Prop | Tipo | Padrão | Descrição |
| :--- | :--- | :--- | :--- |
| `fields` | `FieldDef[]` | `[]` | Lista de definições dos campos a serem exibidos. |
| `schema` | `z.ZodSchema` | `undefined` | Schema Zod customizado. Se omitido, o schema é autogerado a partir dos `fields`. |
| `data` | `Record<string, any> \| null` | `null` | Dados iniciais para preencher o formulário (útil em edições). |
| `showRequiredIndicator` | `boolean` | `true` | Exibe o aviso/legenda de que os campos com `*` são obrigatórios. |
| `onSubmit` | `(data: any) => void` | `() => {}` | Função executada quando o formulário é enviado com sucesso. |
| `onChange` | `(data: any) => void` | `() => {}` | Callback executado a cada alteração em qualquer campo. |
| `isLoading` | `boolean` | `false` | Se ativo, desabilita o botão de submit e exibe um spinner visual. |
| `submitLabel` | `string` | `"Salvar"` | Texto exibido no botão principal de submit. |
| `showSubmitButton` | `boolean` | `true` | Define se o botão de submit nativo deve ser renderizado. |
| `validationMode` | `string` | `"onSubmit"` | Modo de validação do Hook Form (`onSubmit`, `onBlur`, `onChange`, `onTouched`, `all`). |

---

## 🛠️ Métodos Expostos Imperativamente (`FormRef`)
Ao passar uma `ref` para o componente `<Form ref={formRef} />`, você tem acesso às seguintes funções:

- **`reset(values?: Record<string, unknown>)`**: Redefine o estado do formulário para os valores padrão ou para o objeto fornecido.
- **`setValue(name: string, value: any, options?: object)`**: Atualiza o valor de um campo específico manualmente.
- **`watch(callback: (value: any) => void)`**: Monitora alterações no estado do formulário em tempo real.
- **`getValues()`**: Retorna os valores atuais de todos os campos sem disparar re-renderizações adicionais.

---

## 📝 Lista de Campos Suportados (`FieldDef`)

Todos os campos compartilham um conjunto de propriedades base (`BaseField`):
- `name`: Identificador único do campo (chave no objeto de dados).
- `label`: Rótulo de texto exibido sobre o input.
- `required`: Indica se o preenchimento é obrigatório.
- `requiredMessage`: Mensagem de erro customizada caso o campo obrigatório não seja preenchido.
- `hidden`: Oculta o campo do layout.
- `editable`: Se `false`, o campo torna-se somente leitura.
- `defaultValue`: Valor de inicialização do campo.
- `className`: Classes Tailwind customizadas para estilização do container do campo.
- `visibleIf`: Regra de exibição condicional. Exemplo: `visibleIf: { field: "checkboxName", operator: "equals", value: true }`.
- `onChange`: Callback disparado ao alterar o campo, fornecendo os helpers `setValue` e `watch`.

---

### 1. Campo de Texto Comum (`type: "text"`)
Renderiza uma caixa de texto simples ou uma área de texto multilinha.
- **Propriedades Específicas**:
  - `maxLength` (`number`): Limite máximo de caracteres.
  - `minLength` (`number`): Limite mínimo de caracteres para validação.
  - `multiline` (`boolean`): Se `true`, renderiza como `<Textarea />`.
  - `minHeight` (`number`): Altura mínima para a área de texto multilinha.
  - `placeholder` (`string`): Texto dica interno do campo.
  - `keyboardType` (`string`): Tipo de teclado associado (ex: `"text"`, `"url"`).
  - `mask` (`(text: string) => string`): Função de máscara síncrona.

---

### 2. Campo de E-mail (`type: "email"`)
Garante validação interna de endereço eletrônico válido.
- **Propriedades Específicas**:
  - `maxLength` (`number`): Limite máximo de caracteres.
  - `placeholder` (`string`): Dica de preenchimento.

---

### 3. Campo de Senha (`type: "password"`)
Input com caracteres ocultos para senhas.
- **Propriedades Específicas**:
  - `maxLength` / `minLength` (`number`): Limites de caracteres.
  - `placeholder` (`string`): Dica de preenchimento.

---

### 4. Campo de Telefone (`type: "tel"`)
Input voltado para números telefônicos.
- **Propriedades Específicas**:
  - `maxLength` / `minLength` (`number`): Limites de caracteres.
  - `placeholder` (`string`): Dica de preenchimento.

---

### 5. Campo Numérico (`type: "number"`)
Entrada de valores numéricos que aceita números inteiros ou decimais.
- **Propriedades Específicas**:
  - `min` / `max` (`number`): Limites de valor aceitáveis.
  - `minMessage` / `maxMessage` (`string`): Mensagens personalizadas de limite de valor.
  - `placeholder` (`string`): Dica de preenchimento.
  - `keyboardType` (`string`): Padrão do teclado.

---

### 6. Campo Booleano (`type: "boolean"`)
Representa um switch liga/desliga, checkbox ou seleção sim/não.
- **Propriedades Específicas**:
  - `mustBeTrue` (`boolean`): Se `true`, obriga o usuário a marcar a caixa (ex: Termos de Uso).
  - `mustBeTrueMessage` (`string`): Mensagem de erro ao não aceitar o campo obrigatório.
  - `opcoes` (`string[]`): Rótulos customizados para botões de rádio ou switches.
  - `labelTrue` / `labelFalse` (`string`): Rótulos das opções Sim/Não.

---

### 7. Campo Monetário (`type: "currency"`)
Input de valores formatados como Real Brasileiro (R$). Remove automaticamente símbolos para validação numérica por baixo dos panos.

---

### 8. Campo de Data (`type: "date"`)
Seletor de calendário para datas (ano, mês e dia).
- **Propriedades Específicas**:
  - `noFutureDate` (`boolean`): Impede a seleção de datas no futuro.
  - `alertFutureDate` (`boolean`): Emite um aviso sobre datas futuras.
  - `futureDateMessage` (`string`): Mensagem de erro personalizada para datas futuras.
  - `showCurrentButton` (`boolean`): Mostra o atalho "Hoje" no seletor.

---

### 9. Campo de Data e Hora (`type: "datetime"`)
Seletor completo incluindo calendário e horário.
- **Propriedades Específicas**:
  - `noFutureDate` / `futureDateMessage` / `showCurrentButton` similares ao campo de data.

---

### 10. Seletor Simples (`type: "picker"`)
Menu dropdown para escolha de uma única opção.
- **Propriedades Específicas**:
  - `options` (`FieldOption[]`): Array de objetos `{ label: string, value: string | number }`.
  - `optionsSource`: Configura a busca dinâmica de opções na API:
    - `url` (`string`): Endpoint da requisição.
    - `valueKey` (`string`): Propriedade da resposta usada como valor.
    - `labelKey` (`string`): Propriedade da resposta usada como rótulo.
    - `dependsOn` (`string`): Nome do campo do qual este depende (ex: buscar Cidades baseado no Estado).
    - `queryParam` (`string`): Nome do parâmetro de busca na URL.
    - `resultKey` (`string`): Chave do array no JSON de resposta.
  - `placeholder` (`string`): Rótulo inicial de seleção.

---

### 11. Seletor com Busca (`type: "searchPicker"`)
Combobox avançado com barra de pesquisa interna, ideal para listas grandes e suporte a seleção múltipla.
- **Propriedades Específicas**:
  - `options` / `optionsSource` / `placeholder` idênticos ao `picker`.
  - `searchable` (`boolean`): Ativa o input de pesquisa interna.
  - `searchPlaceholder` (`string`): Placeholder do input de pesquisa.
  - `multiSelect` (`boolean`): Ativa a seleção múltipla (cria um array de valores).
  - `emptyMessage` (`string`): Mensagem caso a busca não retorne nenhum item.
  - `onSearchChange` (`(query: string) => void`): Monitora a digitação da pesquisa.

---

### 12. Fila/Grupo de Campos (`type: "fieldArray"`)
Permite criar listas dinâmicas de campos (formulários com linhas repetidas, ex: Adicionar Contatos).
- **Propriedades Específicas**:
  - `fields` (`FieldDef[]`): Subcampos que serão renderizados dentro de cada linha.
  - `minRows` / `maxRows` (`number`): Limites de registros permitidos.
  - `addButtonLabel` (`string`): Texto do botão de adicionar nova linha.
  - `removeButtonLabel` (`string`): Rótulo do botão de exclusão de linha.

---

### 13. Campo Oculto (`type: "hidden"`)
Mantém valores no estado do formulário sem renderizar nenhum elemento visual no DOM.
- **Propriedades Específicas**:
  - `defaultValue` (`any`): Valor interno inicial.

---

### 14. Rótulo de Seção (`type: "label"`)
Insere cabeçalhos de seção, divisórias e textos descritivos estáticos no layout do formulário.

---

### 15. Botão de Ação Intermediário (`type: "button"`)
Exibe um botão de ação com clique customizado no meio dos campos.
- **Propriedades Específicas**:
  - `onPress` (`() => void`): Ação ao clicar.
  - `disabled` (`boolean`): Desativa o botão.
  - `renderAfter` (`() => ReactNode`): Renderiza elementos adjacentes extras.

---

### 16. Renderizador Customizado (`type: "custom"`)
Escapa das definições estáticas permitindo injetar qualquer componente React/Shadcn customizado integrado diretamente ao React Hook Form.
- **Propriedades Específicas**:
  - `render` (`(helpers: { control, errors, setValue, watch }) => ReactNode`): Função que recebe o controle do formulário para renderizar o componente.

---

## 🔍 Exemplo de Implementação

Abaixo, um exemplo completo declarando campos textuais, visibilidade condicional, seletores e validações dinâmicas:

```tsx
import React, { useRef } from 'react';
import Form from '@/components/Form/FormWeb';
import type { FieldDef, FormRef } from '@/components/Form/types';

export default function ExemploFormulario() {
  const formRef = useRef<FormRef>(null);

  const fields: FieldDef[] = [
    {
      type: "label",
      label: "Dados Pessoais",
      className: "text-lg font-bold border-b pb-2 mb-4"
    },
    {
      name: "nome",
      label: "Nome Completo",
      type: "text",
      required: true,
      requiredMessage: "O nome completo é obrigatório",
      placeholder: "Digite seu nome..."
    },
    {
      name: "email",
      label: "E-mail de Contato",
      type: "email",
      required: true,
      placeholder: "nome@empresa.com"
    },
    {
      name: "idade",
      label: "Idade",
      type: "number",
      min: 18,
      minMessage: "Você deve ser maior de idade para se cadastrar",
      required: true
    },
    {
      name: "possuiCarro",
      label: "Possui veículo próprio?",
      type: "boolean",
      defaultValue: false
    },
    {
      name: "placaVeiculo",
      label: "Placa do Veículo",
      type: "text",
      required: true,
      placeholder: "ABC-1234",
      // Exibido condicionalmente apenas se 'possuiCarro' for verdadeiro
      visibleIf: {
        field: "possuiCarro",
        operator: "equals",
        value: true
      }
    },
    {
      name: "categoriaFavorita",
      label: "Categoria de Interesse",
      type: "searchPicker",
      placeholder: "Selecione uma opção...",
      required: true,
      options: [
        { label: "Fiscalização Ambiental", value: 1 },
        { label: "Fiscalização de Obras", value: 2 },
        { label: "Controle de Posturas", value: 3 }
      ]
    }
  ];

  const handleSubmit = (data: any) => {
    console.log("Dados enviados:", data);
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-2xl shadow-md border border-neutral-100 mt-10">
      <Form
        ref={formRef}
        fields={fields}
        onSubmit={handleSubmit}
        submitLabel="Enviar Formulário"
        validationMode="onBlur"
      />
    </div>
  );
}
```
