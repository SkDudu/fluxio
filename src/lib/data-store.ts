import type { Cliente, Solicitacao, Processo, Documento, Contrato, Cobranca, Mensagem, Membro, Prospect, StatusProspect, Proposta } from "@/types"
import { TEMPLATES_SOLICITACOES } from "@/lib/templates"
import { cadastrarCliente } from "@/lib/auth-service"

const STORE_KEY = "fluxio_data"

export interface AppData {
  clientes: Cliente[]
  solicitacoes: Solicitacao[]
  processos: Processo[]
  documentos: Documento[]
  contratos: Contrato[]
  cobrancas: Cobranca[]
  mensagens: Mensagem[]
  prospects: Prospect[]
}

function getEmptyData(): AppData {
  return {
    clientes: [],
    solicitacoes: [],
    processos: [],
    documentos: [],
    contratos: [],
    cobrancas: [],
    mensagens: [],
    prospects: [],
  }
}

export function loadData(): AppData {
  if (typeof window === "undefined") return getEmptyData()
  const stored = localStorage.getItem(STORE_KEY)
  if (!stored) return getEmptyData()
  try {
    const parsed = JSON.parse(stored) as Partial<AppData>
    return {
      clientes: parsed.clientes ?? [],
      solicitacoes: parsed.solicitacoes ?? [],
      processos: parsed.processos ?? [],
      documentos: parsed.documentos ?? [],
      contratos: parsed.contratos ?? [],
      cobrancas: parsed.cobrancas ?? [],
      mensagens: parsed.mensagens ?? [],
      prospects: parsed.prospects ?? [],
    }
  } catch {
    return getEmptyData()
  }
}

export function saveData(data: AppData) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORE_KEY, JSON.stringify(data))
}

export function addCliente(cliente: Cliente) {
  const data = loadData()
  data.clientes.push(cliente)
  saveData(data)
  return cliente
}

export function addProcesso(processo: Processo) {
  const data = loadData()
  data.processos.push(processo)
  saveData(data)
  return processo
}

export function addSolicitacao(solicitacao: Solicitacao) {
  const data = loadData()
  data.solicitacoes.push(solicitacao)
  saveData(data)
  return solicitacao
}

export function removeProcesso(id: string) {
  const data = loadData()
  const processo = data.processos.find((p) => p.id === id)
  if (!processo) return

  const processoNome = processo.nome
  const solicitacoesIds = data.solicitacoes
    .filter((s) => s.processo?.id === id)
    .map((s) => s.id)

  data.processos = data.processos.filter((p) => p.id !== id)
  data.solicitacoes = data.solicitacoes.filter((s) => s.processo?.id !== id)
  data.documentos = data.documentos.filter(
    (d) => !solicitacoesIds.includes(d.solicitacao ?? "") && d.processo !== processoNome
  )
  saveData(data)
}

export function addDocumento(documento: Documento) {
  const data = loadData()
  data.documentos.push(documento)
  saveData(data)
  return documento
}

export function addMensagem(mensagem: Mensagem) {
  const data = loadData()
  data.mensagens.push(mensagem)
  saveData(data)
  return mensagem
}

export function addMensagemSistema(dados: {
  clienteId: string
  solicitacaoId?: string
  processoId?: string
  texto: string
  documentoId?: string
}) {
  return addMensagem({
    id: `msg-${Date.now()}`,
    clienteId: dados.clienteId,
    solicitacaoId: dados.solicitacaoId,
    processoId: dados.processoId,
    autor: { nome: "Sistema", perfil: "SISTEMA" },
    texto: dados.texto,
    tipo: "sistema",
    criadaEm: new Date().toISOString(),
    lida: false,
    documentoId: dados.documentoId,
  })
}

export function getMensagensDoCliente(clienteId: string): Mensagem[] {
  const data = loadData()
  return data.mensagens
    .filter((m) => m.clienteId === clienteId)
    .sort((a, b) => new Date(a.criadaEm).getTime() - new Date(b.criadaEm).getTime())
}

export function removeCliente(id: string) {
  const data = loadData()
  const cliente = data.clientes.find((c) => c.id === id)
  if (!cliente) return

  const clienteNome = cliente.nome

  data.clientes = data.clientes.filter((c) => c.id !== id)
  data.solicitacoes = data.solicitacoes.filter((s) => s.cliente.id !== id)
  data.processos = data.processos.filter((p) => p.cliente.id !== id)
  data.documentos = data.documentos.filter((d) => d.cliente !== clienteNome)
  data.contratos = data.contratos.filter((c) => c.cliente !== clienteNome)
  data.cobrancas = data.cobrancas.filter((c) => c.cliente !== clienteNome)
  saveData(data)
}

export function updateDocumentoStatus(id: string, status: Documento["status"]) {
  const data = loadData()
  const doc = data.documentos.find((d) => d.id === id)
  if (!doc) return
  doc.status = status
  if (status === "RECEBIDO") {
    doc.recebidoEm = new Date().toISOString()
  }
  saveData(data)
}

export function clearAllData() {
  if (typeof window === "undefined") return
  localStorage.removeItem(STORE_KEY)
}

export function updateSolicitacaoStatus(id: string, status: Solicitacao["status"], concluidaEm?: string) {
  const data = loadData()
  const sol = data.solicitacoes.find((s) => s.id === id)
  if (!sol) return

  // Se for concluir, verifica se há documentos pendentes
  if (status === "CONCLUIDA") {
    const docsDaSol = data.documentos.filter((d) => d.solicitacao === id)
    const temDocsPendentes = docsDaSol.some((d) => d.status === "SOLICITADO")
    if (temDocsPendentes) {
      return // Não permite concluir se há documentos pendentes
    }
  }

  sol.status = status
  if (concluidaEm) {
    sol.concluidaEm = concluidaEm
  }

  // Atualiza status da solicitação dentro do processo vinculado
  if (sol.processo) {
    const processo = data.processos.find((p) => p.id === sol.processo!.id)
    if (processo) {
      const solNoProcesso = processo.solicitacoes.find((s) => s.id === id)
      if (solNoProcesso) {
        solNoProcesso.status = status
      }
      // Recalcula progresso
      const total = processo.solicitacoes.length
      const concluidas = processo.solicitacoes.filter((s) => s.status === "CONCLUIDA").length
      processo.progresso = Math.round((concluidas / total) * 100)
      if (processo.progresso === 100) {
        processo.status = "CONCLUIDO"
      }
    }
  }

  saveData(data)
}

export function addProspect(prospect: Prospect) {
  const data = loadData()
  data.prospects.push(prospect)
  saveData(data)
  return prospect
}

export function updateProspectStatus(id: string, status: StatusProspect) {
  const data = loadData()
  const prospect = data.prospects.find((p) => p.id === id)
  if (!prospect) return
  prospect.status = status
  if (status === "CONVERTIDO") {
    prospect.convertidoEm = new Date().toISOString()
  }
  saveData(data)
}

export function updateProspect(id: string, dados: Partial<Prospect>) {
  const data = loadData()
  const prospect = data.prospects.find((p) => p.id === id)
  if (!prospect) return
  Object.assign(prospect, dados)
  saveData(data)
}

export function removeProspect(id: string) {
  const data = loadData()
  data.prospects = data.prospects.filter((p) => p.id !== id)
  saveData(data)
}

export function addProposta(prospectId: string, proposta: Proposta) {
  const data = loadData()
  const prospect = data.prospects.find((p) => p.id === prospectId)
  if (!prospect) return
  prospect.proposta = proposta
  prospect.status = "EM_NEGOCIACAO"
  saveData(data)
}

export function converterProspectEmCliente(
  prospectId: string,
  responsavelId: string,
  template: string
): string | null {
  const data = loadData()
  const prospect = data.prospects.find((p) => p.id === prospectId)
  if (!prospect) return null

  // Buscar nome do responsável nos membros
  const membros: Membro[] = JSON.parse(
    typeof window !== "undefined" ? localStorage.getItem("fluxio_users") ?? "[]" : "[]"
  )
  const responsavelObj = membros.find((m) => m.id === responsavelId)
  const responsavelNome = responsavelObj?.nome ?? "Responsável"

  const clienteId = `c${Date.now()}`
  const processoId = `p${Date.now()}`

  // 1. Criar Cliente
  const novoCliente: Cliente = {
    id: clienteId,
    nome: prospect.nome,
    responsavel: { id: responsavelId, nome: responsavelNome },
    status: "ATIVO",
    qtdSolicitacoes: 0,
    createdAt: new Date().toISOString().split("T")[0],
    email: prospect.email,
    telefone: prospect.telefone,
  }
  data.clientes.push(novoCliente)

  // 2. Criar Processo com solicitações do template
  const titulosSolicitacoes =
    template === "Personalizado" ? [] : TEMPLATES_SOLICITACOES[template] ?? []

  const novasSolicitacoes = titulosSolicitacoes.map((titulo: string, idx: number) => {
    const prazo = new Date()
    prazo.setDate(prazo.getDate() + 7 * (idx + 1))
    const solId = `s${Date.now()}_${idx}`
    return {
      id: solId,
      titulo,
      cliente: { id: clienteId, nome: prospect.nome },
      processo: { id: processoId, nome: template },
      responsavel: { id: responsavelId, nome: responsavelNome },
      status: "ABERTA" as const,
      prazo: {
        data: prazo.toISOString().split("T")[0],
        hora: "18:00",
        timezone: "America/Sao_Paulo",
      },
      criadaEm: new Date().toISOString(),
    }
  })

  const novoProcesso: Processo = {
    id: processoId,
    nome: template,
    cliente: { id: clienteId, nome: prospect.nome },
    responsavel: { id: responsavelId, nome: responsavelNome },
    status: "EM_ANDAMENTO",
    progresso: 0,
    solicitacoes: novasSolicitacoes.map((s: { id: string; titulo: string; status: string }) => ({
      id: s.id,
      titulo: s.titulo,
      status: s.status as import("@/types").StatusSolicitacao,
    })),
  }
  data.processos.push(novoProcesso)

  // 3. Criar Solicitações
  novasSolicitacoes.forEach((s: Solicitacao) => data.solicitacoes.push(s))

  // 4. Criar conta de acesso do cliente
  cadastrarCliente({
    id: clienteId,
    nome: prospect.nome,
    email: prospect.email,
    senha: "Cliente@123",
  })

  // 5. Enviar mensagens de sistema
  addMensagemSistema({
    clienteId,
    processoId,
    texto: `🚀 Processo "${template}" iniciado com ${novasSolicitacoes.length} solicitação${novasSolicitacoes.length !== 1 ? "ões" : ""}.`,
  })

  novasSolicitacoes.forEach((s: { id: string; titulo: string }) => {
    addMensagemSistema({
      clienteId,
      solicitacaoId: s.id,
      processoId,
      texto: `📋 Solicitação criada: "${s.titulo}"`,
    })
  })

  // 6. Atualizar status do Prospect
  prospect.status = "CONVERTIDO"
  prospect.convertidoEm = new Date().toISOString()
  prospect.clienteId = clienteId

  saveData(data)
  return clienteId
}
