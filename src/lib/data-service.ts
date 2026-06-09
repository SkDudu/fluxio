import { loadData } from "./data-store"
import type {
  Cliente,
  Solicitacao,
  Processo,
  Documento,
  Contrato,
  Cobranca,
  Mensagem,
  Membro,
  Prospect,
} from "@/types"

export function useData() {
  const stored = loadData()
  return {
    clientes: stored.clientes as Cliente[],
    solicitacoes: stored.solicitacoes as Solicitacao[],
    processos: stored.processos as Processo[],
    documentos: stored.documentos as Documento[],
    contratos: stored.contratos as Contrato[],
    cobrancas: stored.cobrancas as Cobranca[],
    mensagens: stored.mensagens as Mensagem[],
    prospects: stored.prospects as Prospect[],
    membros: [] as Membro[],
  }
}
