'use client'

import { useState } from 'react'

interface SearchResult {
  tribunal: string
  title: string
  summary: string
  date?: string
  number?: string
  url: string
}

const TRIBUNAIS = [
  { id: 'stf', name: 'STF', fullName: 'Supremo Tribunal Federal' },
  { id: 'stj', name: 'STJ', fullName: 'Superior Tribunal de Justiça' },
  { id: 'tst', name: 'TST', fullName: 'Tribunal Superior do Trabalho' },
  { id: 'trf1', name: 'TRF1', fullName: 'Tribunal Regional Federal 1ª Região' },
  { id: 'trf2', name: 'TRF2', fullName: 'Tribunal Regional Federal 2ª Região' },
  { id: 'trf3', name: 'TRF3', fullName: 'Tribunal Regional Federal 3ª Região' },
  { id: 'trf4', name: 'TRF4', fullName: 'Tribunal Regional Federal 4ª Região' },
  { id: 'trf5', name: 'TRF5', fullName: 'Tribunal Regional Federal 5ª Região' },
  { id: 'trf6', name: 'TRF6', fullName: 'Tribunal Regional Federal 6ª Região' },
  { id: 'trt1', name: 'TRT1', fullName: 'TRT 1ª Região (RJ)' },
  { id: 'trt2', name: 'TRT2', fullName: 'TRT 2ª Região (SP)' },
  { id: 'trt3', name: 'TRT3', fullName: 'TRT 3ª Região (MG)' },
  { id: 'trt4', name: 'TRT4', fullName: 'TRT 4ª Região (RS)' },
  { id: 'trt5', name: 'TRT5', fullName: 'TRT 5ª Região (BA)' },
  { id: 'tjsp', name: 'TJSP', fullName: 'Tribunal de Justiça de São Paulo' },
  { id: 'tjrj', name: 'TJRJ', fullName: 'Tribunal de Justiça do Rio de Janeiro' },
  { id: 'tjmg', name: 'TJMG', fullName: 'Tribunal de Justiça de Minas Gerais' },
  { id: 'tjrs', name: 'TJRS', fullName: 'Tribunal de Justiça do Rio Grande do Sul' },
  { id: 'tjba', name: 'TJBA', fullName: 'Tribunal de Justiça da Bahia' },
]

export default function Home() {
  const [query, setQuery] = useState('')
  const [selectedTribunals, setSelectedTribunals] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SearchResult[]>([])
  const [searched, setSearched] = useState(false)

  const handleTribunalToggle = (tribunalId: string) => {
    setSelectedTribunals(prev =>
      prev.includes(tribunalId)
        ? prev.filter(id => id !== tribunalId)
        : [...prev, tribunalId]
    )
  }

  const handleSelectAll = () => {
    if (selectedTribunals.length === TRIBUNAIS.length) {
      setSelectedTribunals([])
    } else {
      setSelectedTribunals(TRIBUNAIS.map(t => t.id))
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!query.trim() || selectedTribunals.length === 0) {
      alert('Por favor, insira um termo de pesquisa e selecione ao menos um tribunal.')
      return
    }

    setLoading(true)
    setSearched(true)
    setResults([])

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          tribunals: selectedTribunals,
        }),
      })

      const data = await response.json()
      setResults(data.results || [])
    } catch (error) {
      console.error('Erro na pesquisa:', error)
      alert('Erro ao realizar a pesquisa. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>🏛️ Agente de Jurisprudência</h1>
        <p>Pesquise jurisprudência, temas e decisões vinculantes em tribunais brasileiros</p>
      </header>

      <section className="search-section">
        <form onSubmit={handleSearch} className="search-form">
          <div className="form-group">
            <label htmlFor="query">Termo de pesquisa</label>
            <input
              id="query"
              type="text"
              className="search-input"
              placeholder="Ex: dano moral, prescrição, súmula 297..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label>Tribunais</label>
              <button
                type="button"
                onClick={handleSelectAll}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#667eea',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}
              >
                {selectedTribunals.length === TRIBUNAIS.length ? 'Desmarcar todos' : 'Selecionar todos'}
              </button>
            </div>
            <div className="tribunal-grid">
              {TRIBUNAIS.map(tribunal => (
                <div key={tribunal.id} className="tribunal-checkbox">
                  <input
                    type="checkbox"
                    id={tribunal.id}
                    checked={selectedTribunals.includes(tribunal.id)}
                    onChange={() => handleTribunalToggle(tribunal.id)}
                  />
                  <label htmlFor={tribunal.id}>{tribunal.name}</label>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="search-button"
            disabled={loading}
          >
            {loading ? 'Pesquisando...' : '🔍 Pesquisar'}
          </button>
        </form>
      </section>

      {loading && (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Pesquisando nos tribunais selecionados...</p>
        </div>
      )}

      {searched && !loading && (
        <section className="results-section">
          <div className="results-header">
            <h2>Resultados da Pesquisa</h2>
            <p className="results-count">
              {results.length > 0
                ? `${results.length} resultado${results.length !== 1 ? 's' : ''} encontrado${results.length !== 1 ? 's' : ''}`
                : 'Nenhum resultado encontrado'}
            </p>
          </div>

          {results.length > 0 ? (
            <div>
              {results.map((result, index) => (
                <div key={index} className="result-card">
                  <span className="result-tribunal">{result.tribunal}</span>
                  <h3 className="result-title">{result.title}</h3>
                  {(result.number || result.date) && (
                    <div className="result-metadata">
                      {result.number && <span>📋 {result.number}</span>}
                      {result.date && <span>📅 {result.date}</span>}
                    </div>
                  )}
                  <p className="result-summary">{result.summary}</p>
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="result-link"
                  >
                    Ver decisão completa →
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <div className="no-results-icon">🔍</div>
              <p>Nenhum resultado encontrado para sua pesquisa.</p>
              <p>Tente usar outros termos ou selecionar mais tribunais.</p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
