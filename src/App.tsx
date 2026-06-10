import FormBuilderWorkspace from "./components/Form/FormBuilderWorkspace"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Database, FileCode, Cpu } from "lucide-react"

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      {/* Premium Header */}
      <header className="relative overflow-hidden border-b bg-gradient-to-br from-primary/10 via-background to-accent/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 shadow-inner">
                  <Cpu className="h-5 w-5 text-primary animate-pulse" />
                </div>
                <Badge variant="secondary" className="text-xs font-mono bg-primary/10 text-primary border-primary/20">
                  Fullstack Workspace v1.2
                </Badge>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Form Builder & Prisma Generator
              </h1>
              <p className="text-md text-muted-foreground max-w-3xl leading-relaxed">
                Desenhe formulários visualmente no formato de <strong>metadados (`FieldDef[]`)</strong>, 
                gerencie validações em tempo real e exporte instantaneamente o <strong>Schema Prisma completo</strong> 
                e a rota de <strong>Back-end</strong> correspondente com Zod para o seu banco.
              </p>
            </div>

            {/* Quick stats / Features */}
            <div className="flex flex-col gap-2 rounded-xl border bg-card/50 p-4 backdrop-blur shadow-sm">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Database className="h-3.5 w-3.5 text-primary" />
                <span>Compatível: <strong>SQLite, PostgreSQL, MySQL, MongoDB</strong></span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FileCode className="h-3.5 w-3.5 text-emerald-500" />
                <span>Mapeamento: <strong>Relações 1-N (FieldArrays) & Enums</strong></span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>Integração: <strong>Validações Zod prontas p/ o Servidor</strong></span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Area */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        <FormBuilderWorkspace />
      </main>

      {/* Modern Footer */}
      <footer className="mt-16 border-t bg-muted/20 py-8">
        <div className="mx-auto max-w-7xl px-6 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            <strong>Antigravity Pair Programming</strong> • Form Builder de Metadados & Prisma Schema Engine
          </p>
          <p className="text-xs text-muted-foreground/60">
            A infraestrutura de formulário dinâmico no front-end suporta os mesmos tipos de campos do React Native.
          </p>
        </div>
      </footer>
    </div>
  )
}