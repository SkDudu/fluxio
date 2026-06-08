import type {
  Solicitacao,
  Processo,
  Cliente,
  Membro,
  Mensagem,
  Documento,
  Contrato,
  Cobranca,
} from "@/types"

export const membrosMock: Membro[] = [
  { id: "m1", nome: "Carlos Silva", email: "carlos@escritorio.com", senha: "Dev1234@", cargo: "Contador", status: "ATIVO", solicitacoesAtribuidas: 12 },
  { id: "m2", nome: "Ana Oliveira", email: "ana@escritorio.com", senha: "Dev1234@", cargo: "Analista Fiscal", status: "ATIVO", solicitacoesAtribuidas: 8 },
  { id: "m3", nome: "Pedro Santos", email: "pedro@escritorio.com", senha: "Dev1234@", cargo: "Analista DP", status: "ATIVO", solicitacoesAtribuidas: 15 },
  { id: "m4", nome: "Marina Costa", email: "marina@escritorio.com", senha: "Dev1234@", cargo: "Auxiliar", status: "ATIVO", solicitacoesAtribuidas: 5 },
]

export const clientesMock: Cliente[] = [
  { id: "c1", nome: "Tech Solutions Ltda", responsavel: { id: "m1", nome: "Carlos Silva" }, status: "ATIVO", qtdSolicitacoes: 23, createdAt: "2024-01-15" },
  { id: "c2", nome: "Comércio Brasil Eireli", responsavel: { id: "m2", nome: "Ana Oliveira" }, status: "ATIVO", qtdSolicitacoes: 15, createdAt: "2024-03-20" },
  { id: "c3", nome: "Indústria Nacional S.A.", responsavel: { id: "m3", nome: "Pedro Santos" }, status: "ATIVO", qtdSolicitacoes: 31, createdAt: "2023-11-01" },
  { id: "c4", nome: "Serviços Gerais ME", responsavel: { id: "m1", nome: "Carlos Silva" }, status: "INATIVO", qtdSolicitacoes: 2, createdAt: "2024-06-10" },
  { id: "c5", nome: "Construtora Nova Era", responsavel: { id: "m4", nome: "Marina Costa" }, status: "ATIVO", qtdSolicitacoes: 7, createdAt: "2025-01-05" },
]

export const solicitacoesMock: Solicitacao[] = [
  {
    id: "s1",
    titulo: "Enviar Extrato Bancário",
    cliente: { id: "c1", nome: "Tech Solutions Ltda" },
    processo: { id: "p1", nome: "Abertura de Empresa" },
    responsavel: { id: "m1", nome: "Carlos Silva" },
    status: "EM_EXECUCAO",
    prazo: { data: "2026-06-15", hora: "18:00", timezone: "America/Sao_Paulo" },
    criadaEm: "2026-06-01T10:00:00",
  },
  {
    id: "s2",
    titulo: "Solicitar Certidão Negativa",
    cliente: { id: "c2", nome: "Comércio Brasil Eireli" },
    responsavel: { id: "m2", nome: "Ana Oliveira" },
    status: "AGUARDANDO_CLIENTE",
    prazo: { data: "2026-06-20", hora: "18:00", timezone: "America/Sao_Paulo" },
    criadaEm: "2026-06-02T14:30:00",
  },
  {
    id: "s3",
    titulo: "Assinar Contrato Social",
    cliente: { id: "c1", nome: "Tech Solutions Ltda" },
    processo: { id: "p1", nome: "Abertura de Empresa" },
    responsavel: { id: "m3", nome: "Pedro Santos" },
    status: "ABERTA",
    prazo: { data: "2026-06-10", hora: "12:00", timezone: "America/Sao_Paulo" },
    criadaEm: "2026-06-03T09:15:00",
  },
  {
    id: "s4",
    titulo: "Enviar Notas Fiscais",
    cliente: { id: "c3", nome: "Indústria Nacional S.A." },
    responsavel: { id: "m1", nome: "Carlos Silva" },
    status: "CONCLUIDA",
    criadaEm: "2026-05-20T08:00:00",
    concluidaEm: "2026-05-25T16:30:00",
  },
  {
    id: "s5",
    titulo: "Revisar Declaração de IR",
    cliente: { id: "c5", nome: "Construtora Nova Era" },
    responsavel: { id: "m4", nome: "Marina Costa" },
    status: "EM_ANALISE",
    prazo: { data: "2026-06-30", hora: "23:59", timezone: "America/Sao_Paulo" },
    criadaEm: "2026-06-05T11:00:00",
  },
  {
    id: "s6",
    titulo: "Atualizar Cadastro",
    cliente: { id: "c2", nome: "Comércio Brasil Eireli" },
    responsavel: { id: "m2", nome: "Ana Oliveira" },
    status: "CANCELADA",
    criadaEm: "2026-05-10T13:00:00",
  },
  {
    id: "s7",
    titulo: "Enviar Balanço Patrimonial",
    cliente: { id: "c3", nome: "Indústria Nacional S.A." },
    responsavel: { id: "m3", nome: "Pedro Santos" },
    status: "ABERTA",
    prazo: { data: "2026-06-08", hora: "18:00", timezone: "America/Sao_Paulo" },
    criadaEm: "2026-06-06T07:00:00",
  },
  {
    id: "s8",
    titulo: "Solicitar Alvará de Funcionamento",
    cliente: { id: "c1", nome: "Tech Solutions Ltda" },
    processo: { id: "p1", nome: "Abertura de Empresa" },
    responsavel: { id: "m1", nome: "Carlos Silva" },
    status: "AGUARDANDO_CLIENTE",
    prazo: { data: "2026-06-25", hora: "18:00", timezone: "America/Sao_Paulo" },
    criadaEm: "2026-06-04T15:00:00",
  },
]

export const processosMock: Processo[] = [
  {
    id: "p1",
    nome: "Abertura de Empresa",
    cliente: { id: "c1", nome: "Tech Solutions Ltda" },
    responsavel: { id: "m1", nome: "Carlos Silva" },
    status: "EM_ANDAMENTO",
    progresso: 60,
    solicitacoes: [
      { id: "s1", titulo: "Enviar Extrato Bancário", status: "EM_EXECUCAO" },
      { id: "s3", titulo: "Assinar Contrato Social", status: "ABERTA" },
      { id: "s8", titulo: "Solicitar Alvará de Funcionamento", status: "AGUARDANDO_CLIENTE" },
    ],
  },
  {
    id: "p2",
    nome: "Alteração Contratual",
    cliente: { id: "c2", nome: "Comércio Brasil Eireli" },
    responsavel: { id: "m2", nome: "Ana Oliveira" },
    status: "EM_ANDAMENTO",
    progresso: 30,
    solicitacoes: [
      { id: "s2", titulo: "Solicitar Certidão Negativa", status: "AGUARDANDO_CLIENTE" },
    ],
  },
  {
    id: "p3",
    nome: "Imposto de Renda 2025",
    cliente: { id: "c3", nome: "Indústria Nacional S.A." },
    responsavel: { id: "m3", nome: "Pedro Santos" },
    status: "CONCLUIDO",
    progresso: 100,
    solicitacoes: [
      { id: "s4", titulo: "Enviar Notas Fiscais", status: "CONCLUIDA" },
    ],
  },
]

export const mensagensMock: Mensagem[] = [
  { id: "msg1", solicitacaoId: "s1", autor: { nome: "Carlos Silva" }, texto: "João, poderia enviar o extrato bancário dos últimos 3 meses?", criadaEm: "2026-06-01T10:30:00", lida: true },
  { id: "msg2", solicitacaoId: "s1", autor: { nome: "João (Cliente)", avatar: "" }, texto: "Claro! Vou enviar ainda hoje.", criadaEm: "2026-06-01T11:00:00", lida: true },
  { id: "msg3", solicitacaoId: "s1", autor: { nome: "Carlos Silva" }, texto: "Ótimo, aguardo o envio.", criadaEm: "2026-06-01T11:05:00", lida: false },
  { id: "msg4", solicitacaoId: "s2", autor: { nome: "Ana Oliveira" }, texto: "Precisamos da certidão negativa federal e estadual.", criadaEm: "2026-06-02T15:00:00", lida: true },
]

export const documentosMock: Documento[] = [
  { id: "d1", nome: "Extrato_Bancario_2026.pdf", tipo: "application/pdf", cliente: "Tech Solutions Ltda", processo: "Abertura de Empresa", solicitacao: "s1", categoria: "Bancário", enviadoEm: "2026-06-02T09:00:00", status: "RECEBIDO" },
  { id: "d2", nome: "Contrato_Social.docx", tipo: "application/docx", cliente: "Tech Solutions Ltda", processo: "Abertura de Empresa", solicitacao: "s3", categoria: "Jurídico", enviadoEm: "2026-06-03T10:00:00", status: "SOLICITADO" },
  { id: "d3", nome: "Nota_Fiscal_2025.pdf", tipo: "application/pdf", cliente: "Indústria Nacional S.A.", solicitacao: "s4", categoria: "Fiscal", enviadoEm: "2026-05-22T14:00:00", status: "APROVADO" },
  { id: "d4", nome: "Certidao_Negativa.pdf", tipo: "application/pdf", cliente: "Comércio Brasil Eireli", solicitacao: "s2", categoria: "Certidão", enviadoEm: "2026-06-04T11:00:00", status: "RECEBIDO" },
]

export const contratosMock: Contrato[] = [
  { id: "ct1", cliente: "Tech Solutions Ltda", valor: 2900, vigencia: "2026-01-01 a 2026-12-31", status: "ATIVO" },
  { id: "ct2", cliente: "Comércio Brasil Eireli", valor: 1900, vigencia: "2026-01-01 a 2026-12-31", status: "ATIVO" },
  { id: "ct3", cliente: "Indústria Nacional S.A.", valor: 4900, vigencia: "2026-01-01 a 2026-12-31", status: "ATIVO" },
  { id: "ct4", cliente: "Construtora Nova Era", valor: 1500, vigencia: "2025-01-01 a 2025-12-31", status: "ENCERRADO" },
]

export const cobrancasMock: Cobranca[] = [
  { id: "cb1", cliente: "Tech Solutions Ltda", valor: 2900, vencimento: "2026-06-10", status: "PENDENTE" },
  { id: "cb2", cliente: "Comércio Brasil Eireli", valor: 1900, vencimento: "2026-06-05", status: "ATRASADA" },
  { id: "cb3", cliente: "Indústria Nacional S.A.", valor: 4900, vencimento: "2026-05-25", status: "PAGA" },
  { id: "cb4", cliente: "Tech Solutions Ltda", valor: 2900, vencimento: "2026-05-10", status: "PAGA" },
]
