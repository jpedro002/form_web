import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { CalendarIcon, Clock, Lock, X } from "lucide-react"
import { format, parse } from "date-fns"
import { ptBR } from "date-fns/locale"

/**
 * Formata data para string no formato YYYY-MM-DD
 */
const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

/**
 * Formata data/hora para string no formato YYYY-MM-DD HH:mm
 */
const formatDateTime = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

/**
 * Campo de data e hora com picker (migrado de RN)
 */
interface DateTimeFieldProps {
  value: string
  onChange: (value: string) => void
  error?: string | null
  editable?: boolean
  mode?: "date" | "datetime"
  showCurrentButton?: boolean
  alertFutureDate?: boolean
  noFutureDate?: boolean
  futureDateMessage?: string
}

const DateTimeField: React.FC<DateTimeFieldProps> = ({
  value,
  onChange,
  error,
  editable = true,
  mode = "datetime",
  showCurrentButton = true,
  noFutureDate = false,
}) => {
  const errorMessage = !error ? null : typeof error === "string" ? error : String(error)
  const isDateOnly = mode === "date"

  const [open, setOpen] = useState(false)
  const [timeValue, setTimeValue] = useState(() => {
    if (value && !isDateOnly && value.includes(" ")) {
      return value.split(" ")[1] || "00:00"
    }
    return "00:00"
  })

  // Parse current value to Date for the calendar
  const selectedDate = React.useMemo(() => {
    if (!value) return undefined
    try {
      const datePart = value.includes(" ") ? value.split(" ")[0] : value
      const parsed = parse(datePart, "yyyy-MM-dd", new Date())
      return isNaN(parsed.getTime()) ? undefined : parsed
    } catch {
      return undefined
    }
  }, [value])

  const isFutureDate = (date: Date): boolean => {
    const now = new Date()
    if (isDateOnly) {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const selected = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      return selected > today
    }
    return date > now
  }

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return

    if (noFutureDate && isFutureDate(date)) {
      return
    }

    if (isDateOnly) {
      onChange(formatDate(date))
      setOpen(false)
    } else {
      // Preserve the time when selecting a date
      const [hours, minutes] = timeValue.split(":").map(Number)
      date.setHours(hours || 0, minutes || 0)
      onChange(formatDateTime(date))
    }
  }

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value
    setTimeValue(newTime)
    if (selectedDate) {
      const [hours, minutes] = newTime.split(":").map(Number)
      const newDate = new Date(selectedDate)
      newDate.setHours(hours || 0, minutes || 0)

      if (noFutureDate && isFutureDate(newDate)) {
        return
      }

      onChange(formatDateTime(newDate))
    }
  }

  const setCurrentDateTime = () => {
    const now = new Date()
    setTimeValue(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`)
    onChange(isDateOnly ? formatDate(now) : formatDateTime(now))
  }

  const displayValue = React.useMemo(() => {
    if (!value) return isDateOnly ? "Selecione uma data" : "Selecione data e hora"
    try {
      if (isDateOnly) {
        const datePart = value.includes(" ") ? value.split(" ")[0] : value
        const parsed = parse(datePart, "yyyy-MM-dd", new Date())
        return isNaN(parsed.getTime()) ? value : format(parsed, "dd/MM/yyyy", { locale: ptBR })
      }
      const datePart = value.includes(" ") ? value.split(" ")[0] : value
      const timePart = value.includes(" ") ? value.split(" ")[1] : ""
      const parsed = parse(datePart, "yyyy-MM-dd", new Date())
      return isNaN(parsed.getTime()) ? value : `${format(parsed, "dd/MM/yyyy", { locale: ptBR })} ${timePart}`
    } catch {
      return value
    }
  }, [value, isDateOnly])

  if (!editable) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between rounded-lg border-2 border-primary/20 bg-primary/5 px-4 py-3">
          <span className="flex-1 text-sm text-foreground">{value || "—"}</span>
          <Lock className="ml-2 h-4 w-4 text-muted-foreground" />
        </div>
        {error && (
          <div className="flex items-center gap-2">
            <div className="h-1 w-1 rounded-full bg-destructive" />
            <p className="flex-1 text-sm text-destructive">{errorMessage}</p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={`w-full justify-between font-normal ${
              !value ? "text-muted-foreground" : ""
            } ${error ? "border-destructive bg-destructive/5" : ""}`}
          >
            <span className="truncate">{displayValue}</span>
            <CalendarIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            locale={ptBR}
            disabled={noFutureDate ? (date) => isFutureDate(date) : undefined}
          />
          {!isDateOnly && (
            <div className="border-t px-4 py-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="time"
                  value={timeValue}
                  onChange={handleTimeChange}
                  className="w-auto"
                />
              </div>
            </div>
          )}
        </PopoverContent>
      </Popover>

      <div className="flex gap-2">
        {showCurrentButton && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={setCurrentDateTime}
            className="text-primary border-primary/30 hover:bg-primary/5"
          >
            {isDateOnly ? (
              <>
                <CalendarIcon className="mr-1 h-3.5 w-3.5" />
                Usar Data Atual
              </>
            ) : (
              <>
                <Clock className="mr-1 h-3.5 w-3.5" />
                Usar Data/Hora Atual
              </>
            )}
          </Button>
        )}

        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange("")}
            className="text-muted-foreground"
          >
            <X className="mr-1 h-3.5 w-3.5" />
            Limpar
          </Button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2">
          <div className="h-1 w-1 rounded-full bg-destructive" />
          <p className="flex-1 text-sm text-destructive">{errorMessage}</p>
        </div>
      )}
    </div>
  )
}

export default DateTimeField
