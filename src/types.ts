export type Frequencia = { periodo: string; frequencia: number }
export type Nome = { nome: string; sexo: string | null; localidade: string; res: Frequencia[] }
export type Ranking = { nome: string; frequencia: number; ranking: number }
export type RespostaRanking = { localidade: string; sexo: string | null; res: Ranking[] }
