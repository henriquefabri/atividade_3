import { useState } from 'react'
import { useFetch } from './hooks/useFetch'
import { useLocalStorage } from './hooks/useLocalStorage'
import type { Nome, RespostaRanking } from './types'

const api = 'https://servicodados.ibge.gov.br/api/v2/censos/nomes'
const decades = [1930,1940,1950,1960,1970,1980,1990,2000]
const colors = ['bg-teal-600','bg-indigo-500','bg-amber-500']
const format = (n: number) => n.toLocaleString('pt-BR')
function periodLabel(period: string) {
  const years = period.match(/\d{4}/g) || []
  return years.length === 1 ? 'Antes de ' + years[0] : years[0] || period
}
function Graph({ names }: { names: Nome[] }) {
  const periods = [...new Set(names.flatMap(n => n.res.map(r => r.periodo)))].sort((a,b) => {
    const year = (s: string) => Number(s.match(/\d{4}/)?.[0] || 0) - ((s.match(/\d{4}/g)?.length || 0) === 1 ? 1 : 0)
    return year(a)-year(b)
  })
  const max = Math.max(1,...names.flatMap(n => n.res.map(r => r.frequencia)))
  return <><div className="flex flex-wrap gap-4 mb-5">{names.map((n,i) => <span key={n.nome} className="flex items-center gap-2"><span className={'w-3 h-3 rounded '+colors[i]}/>{n.nome}</span>)}</div>
  <div className="overflow-x-auto"><div className="flex gap-3 min-w-[650px] items-end">{periods.map(p => <div key={p} className="flex-1 text-center"><div className="h-56 flex items-end justify-center gap-1 border-b border-slate-300">{names.map((n,i) => { const value=n.res.find(r=>r.periodo===p)?.frequencia; return <div key={n.nome} title={n.nome+': '+(value===undefined?'Sem dados':format(value))} className={'w-6 rounded-t '+colors[i]} style={{height:((value||0)/max*100)+'%'}}/> })}</div><div className="text-xs mt-2">{periodLabel(p)}</div></div>)}</div></div>
  <div className="overflow-x-auto mt-5"><table className="w-full text-sm text-left"><thead><tr><th>Década</th>{names.map(n=><th key={n.nome}>{n.nome}</th>)}</tr></thead><tbody>{periods.map(p=><tr key={p} className="border-t"><td className="py-2">{periodLabel(p)}</td>{names.map(n=><td key={n.nome}>{n.res.find(r=>r.periodo===p)?.frequencia.toLocaleString('pt-BR') ?? 'Sem dados'}</td>)}</tr>)}</tbody></table></div></>
}
function Status({loading,error,retry,empty}:{loading:boolean;error:string;retry:()=>void;empty:boolean}) {
  if(loading) return <div role="status" className="space-y-3 animate-pulse"><div className="h-5 bg-slate-200 rounded w-1/2"/><div className="h-32 bg-slate-200 rounded"/><span>Carregando...</span></div>
  if(error) return <div role="alert"><p>{error}</p><button className="bg-slate-200 mt-2" onClick={retry}>Tentar de novo</button></div>
  if(empty) return <p className="text-slate-500">Nenhum resultado encontrado.</p>
  return null
}
export default function App() {
  const [tab,setTab]=useState<'busca'|'ranking'>('busca')
  const [input,setInput]=useState('')
  const [selected,setSelected]=useState<string[]>([])
  const [decade,setDecade]=useState(1990)
  const [sex,setSex]=useState('')
  const [favorites,setFavorites]=useLocalStorage<string[]>('nomes-favoritos',[])
  const [message,setMessage]=useState('')
  const search=useFetch<Nome[]>(selected.length ? api+'/'+selected.map(encodeURIComponent).join('|') : null)
  const ranking=useFetch<RespostaRanking[]>(tab==='ranking'?api+'/ranking?decada='+decade+(sex?'&sexo='+sex:''):null)
  function add(raw:string) {
    const name=raw.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
    if(!/^[A-Z]+$/.test(name)){setMessage('Digite um primeiro nome válido.');return}
    if(selected.includes(name)){setMessage('Nome já selecionado.');return}
    if(selected.length===3){setMessage('Compare até três nomes. Remova um para continuar.');return}
    setSelected([...selected,name]);setInput('');setMessage('')
  }
  function toggle(name:string){setFavorites(old=>old.includes(name)?old.filter(n=>n!==name):[...old,name])}
  const names=search.data?.filter(n=>n.res.length>0)||[]
  const rows=ranking.data?.[0]?.res||[]
  return <><header className="bg-slate-900 text-white"><div className="max-w-5xl mx-auto p-6"><p className="text-teal-300 text-sm uppercase tracking-widest">Censo 2010 · IBGE</p><h1 className="text-3xl font-bold mt-2">Nome em Dados</h1><p className="text-slate-300 mt-2">Descubra a história dos nomes brasileiros.</p></div></header>
  <main className="max-w-5xl mx-auto p-4 space-y-5"><nav className="flex gap-2">{(['busca','ranking'] as const).map(t=><button key={t} onClick={()=>setTab(t)} className={tab===t?'bg-teal-700 text-white':'bg-white'}>{t==='busca'?'Pesquisar nomes':'Ranking'}</button>)}</nav>
  {tab==='busca'?<><section className="bg-white rounded-xl p-5 shadow-sm"><h2 className="font-bold text-xl mb-3">Compare até três nomes</h2><form className="flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();add(input)}}><input aria-label="Nome" placeholder="Ex.: Henrique" value={input} onChange={e=>setInput(e.target.value)} className="flex-1 min-w-0"/><button className="bg-teal-700 text-white">Adicionar</button></form><p role="status" className="text-sm text-amber-700 mt-2">{message}</p><div className="flex flex-wrap gap-2 mt-3">{selected.map(n=><button key={n} className="bg-slate-100" onClick={()=>setSelected(old=>old.filter(x=>x!==n))}>{n} ×</button>)}</div></section>
  <section className="bg-white rounded-xl p-5 shadow-sm"><h2 className="font-bold text-xl mb-4">Popularidade por década</h2>{!selected.length?<p>Adicione um nome para começar.</p>:<Status {...search} empty={!names.length}/>}
  {!search.loading&&!search.error&&names.length>0&&<><Graph names={names}/><div className="flex flex-wrap gap-2 mt-4">{names.map(n=><button key={n.nome} onClick={()=>toggle(n.nome)} className="bg-teal-50 text-teal-800">{favorites.includes(n.nome)?'Remover favorito':'Favoritar'} {n.nome}</button>)}</div>{selected.filter(n=>!names.some(x=>x.nome.toUpperCase()===n)).map(n=><p key={n} className="mt-2 text-sm">{n}: nenhum resultado.</p>)}</>}</section>
  <section className="bg-white rounded-xl p-5 shadow-sm"><h2 className="font-bold text-xl mb-3">Favoritos</h2>{favorites.length===0?<p>Nenhum favorito salvo.</p>:favorites.map(n=><div key={n} className="flex items-center justify-between border-b py-2"><button onClick={()=>add(n)}>{n}</button><button onClick={()=>toggle(n)} className="text-red-700">Remover</button></div>)}</section></>:<section className="bg-white rounded-xl p-5 shadow-sm"><h2 className="font-bold text-xl mb-4">Ranking de nomes</h2><div className="flex flex-wrap gap-3 mb-5"><label>Década <select value={decade} onChange={e=>setDecade(Number(e.target.value))}>{decades.map(d=><option key={d}>{d}</option>)}</select></label><label>Sexo <select value={sex} onChange={e=>setSex(e.target.value)}><option value="">Todos</option><option value="F">Feminino</option><option value="M">Masculino</option></select></label></div><Status {...ranking} empty={!rows.length}/>{!ranking.loading&&!ranking.error&&rows.map(r=><div key={r.nome} className="flex justify-between border-b py-3"><span>{r.ranking}º · {r.nome}</span><strong>{format(r.frequencia)}</strong></div>)}</section>}
  <footer className="text-sm text-slate-500">Fonte: IBGE, Censo Demográfico 2010. Ausência de dados não significa frequência zero.</footer></main></>
}
