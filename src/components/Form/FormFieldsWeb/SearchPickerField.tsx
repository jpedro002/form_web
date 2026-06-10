import React, { useState, useMemo, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Check, ChevronsUpDown, Lock, X } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * SearchPickerField - Componente de seleção com busca (migrado de RN)
 */

interface Option {
  label: string
  value: string | number
}

interface SearchPickerFieldProps {
  value: string | number | (string | number)[] | null
  onChange: (value: string | number | (string | number)[]) => void
  error?: string | null
  label?: string
  options?: Option[]
  placeholder?: string
  editable?: boolean
  searchable?: boolean
  searchPlaceholder?: string
  multiSelect?: boolean
  emptyMessage?: string
  onSearchChange?: ((query: string) => void) | null
}

const SearchPickerField: React.FC<SearchPickerFieldProps> = ({
  value,
  onChange,
  error,
  label,
  options = [],
  placeholder = "Selecione uma opção",
  editable = true,
  searchable = true,
  searchPlaceholder = "Buscar...",
  multiSelect = false,
  emptyMessage = "Nenhuma opção encontrada",
  onSearchChange = null,
}) => {
  const errorMessage = !error ? null : typeof error === "string" ? error : String(error)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const normalizedValue = useMemo(() => {
    if (multiSelect) {
      return Array.isArray(value) ? value : value ? [value] : []
    }
    return value
  }, [value, multiSelect])

  const compareValues = useCallback((a: string | number, b: string | number) => {
    if (a === b) return true
    return String(a) === String(b)
  }, [])

  const selectedOptions = useMemo(() => {
    if (!normalizedValue || !Array.isArray(normalizedValue)) return []
    return options.filter((opt) =>
      (normalizedValue as (string | number)[]).some((v) => compareValues(v, opt.value))
    )
  }, [options, normalizedValue, compareValues])

  const displayText = useMemo(() => {
    if (multiSelect) {
      if (selectedOptions.length === 0) return placeholder
      return `${selectedOptions.length} selecionados`
    }
    const selectedOption = options.find((opt) => compareValues(opt.value, value as string | number))
    return selectedOption?.label || placeholder
  }, [multiSelect, selectedOptions, value, options, placeholder, compareValues])

  const isSelected = (optionValue: string | number) => {
    if (multiSelect) {
      if (!normalizedValue || !Array.isArray(normalizedValue)) return false
      return (normalizedValue as (string | number)[]).some((v) => compareValues(v, optionValue))
    }
    return compareValues(value as string | number, optionValue)
  }

  const handleSelect = (optionValue: string | number) => {
    if (multiSelect) {
      const arr = normalizedValue as (string | number)[]
      const newValue = isSelected(optionValue)
        ? arr.filter((v) => !compareValues(v, optionValue))
        : [...arr, optionValue]
      onChange(newValue)
    } else {
      onChange(optionValue)
      setDialogOpen(false)
      setSearchQuery("")
    }
  }

  const handleRemoveTag = (optionValue: string | number) => {
    if (multiSelect && Array.isArray(normalizedValue)) {
      const newValue = (normalizedValue as (string | number)[]).filter(
        (v) => !compareValues(v, optionValue)
      )
      onChange(newValue)
    }
  }

  useEffect(() => {
    if (onSearchChange && searchable && dialogOpen) {
      onSearchChange(searchQuery)
    }
  }, [searchQuery, searchable, dialogOpen, onSearchChange])

  if (!editable) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between rounded-lg border-2 border-primary/20 bg-primary/5 px-4 py-3">
          <span className="flex-1 text-sm text-foreground">{displayText}</span>
          <Lock className="ml-2 h-4 w-4 text-muted-foreground" />
        </div>
        {error && <p className="text-sm text-destructive">{errorMessage}</p>}
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <Button
        type="button"
        variant="outline"
        onClick={() => setDialogOpen(true)}
        className={`w-full justify-between font-normal ${
          (multiSelect && (normalizedValue as (string | number)[]).length === 0) ||
          (!multiSelect && !value)
            ? "text-muted-foreground"
            : ""
        } ${error ? "border-destructive bg-destructive/5" : ""}`}
      >
        <span className="truncate">{displayText}</span>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>

      {/* Tags for multiSelect */}
      {multiSelect && selectedOptions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {selectedOptions.map((opt) => (
            <Badge
              key={String(opt.value)}
              variant="secondary"
              className="gap-1 pr-1"
            >
              {opt.label}
              <button
                type="button"
                onClick={() => handleRemoveTag(opt.value)}
                className="ml-1 rounded-full p-0.5 hover:bg-muted"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-destructive">{errorMessage}</p>}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[80vh] overflow-hidden p-0 sm:max-w-[425px]">
          <DialogHeader className="px-4 pt-4 pb-0">
            <DialogTitle>{label || "Selecione"}</DialogTitle>
            <DialogDescription className="sr-only">
              {multiSelect ? "Selecione uma ou mais opções da lista" : "Selecione uma opção da lista"}
            </DialogDescription>
            {multiSelect && (normalizedValue as (string | number)[]).length > 0 && (
              <p className="text-sm text-primary">
                {(normalizedValue as (string | number)[]).length}{" "}
                {(normalizedValue as (string | number)[]).length === 1
                  ? "item selecionado"
                  : "itens selecionados"}
              </p>
            )}
          </DialogHeader>
          <Command shouldFilter={searchable}>
            {searchable && (
              <CommandInput
                placeholder={searchPlaceholder}
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
            )}
            <CommandList className="max-h-[50vh]">
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => {
                  const selected = isSelected(option.value)
                  return (
                    <CommandItem
                      key={String(option.value)}
                      value={option.label}
                      onSelect={() => handleSelect(option.value)}
                      className="cursor-pointer"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selected ? "opacity-100 text-primary" : "opacity-0"
                        )}
                      />
                      <span className={selected ? "font-semibold text-primary" : ""}>
                        {option.label}
                      </span>
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </CommandList>
          </Command>
          {multiSelect && (
            <div className="border-t p-4">
              <Button onClick={() => { setDialogOpen(false); setSearchQuery("") }} className="w-full">
                Confirmar
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SearchPickerField
