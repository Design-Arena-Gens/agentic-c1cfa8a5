import { NextRequest, NextResponse } from 'next/server'

interface SearchResult {
  tribunal: string
  title: string
  summary: string
  date?: string
  number?: string
  url: string
}

const TRIBUNAL_URLS: Record<string, { name: string, searchUrl: string }> = {
  stf: {
    name: 'STF',
    searchUrl: 'https://portal.stf.jus.br/jurisprudencia/pesquisar.asp'
  },
  stj: {
    name: 'STJ',
    searchUrl: 'https://www.stj.jus.br/sites/portalp/Jurisprudencia'
  },
  tst: {
    name: 'TST',
    searchUrl: 'https://jurisprudencia.tst.jus.br/'
  },
  trf1: {
    name: 'TRF1',
    searchUrl: 'https://www.trf1.jus.br/dspace/'
  },
  trf2: {
    name: 'TRF2',
    searchUrl: 'https://www10.trf2.jus.br/jurisprudencia/'
  },
  trf3: {
    name: 'TRF3',
    searchUrl: 'https://www.trf3.jus.br/trf3r/index.php?id=1417'
  },
  trf4: {
    name: 'TRF4',
    searchUrl: 'https://www.trf4.jus.br/trf4/controlador.php?acao=pagina_visualizar&id_pagina=837'
  },
  trf5: {
    name: 'TRF5',
    searchUrl: 'https://www4.trf5.jus.br/jurisprudencia/'
  },
  trf6: {
    name: 'TRF6',
    searchUrl: 'https://www.trf6.jus.br/trf6/pesquisa-de-jurisprudencia/'
  },
  trt1: {
    name: 'TRT1',
    searchUrl: 'https://www.trt1.jus.br/consulta-processual'
  },
  trt2: {
    name: 'TRT2',
    searchUrl: 'https://www.trt2.jus.br/pesquisa-de-jurisprudencia'
  },
  trt3: {
    name: 'TRT3',
    searchUrl: 'https://www.trt3.jus.br/jurisprudencia/'
  },
  trt4: {
    name: 'TRT4',
    searchUrl: 'https://www.trt4.jus.br/portais/trt4/pesquisa-jurisprudencia'
  },
  trt5: {
    name: 'TRT5',
    searchUrl: 'https://www.trt5.jus.br/jurisprudencia'
  },
  tjsp: {
    name: 'TJSP',
    searchUrl: 'https://esaj.tjsp.jus.br/cjsg/consultaCompleta.do'
  },
  tjrj: {
    name: 'TJRJ',
    searchUrl: 'https://www.tjrj.jus.br/web/guest/consultas-consolidadas'
  },
  tjmg: {
    name: 'TJMG',
    searchUrl: 'https://www.tjmg.jus.br/portal-tjmg/jurisprudencia/'
  },
  tjrs: {
    name: 'TJRS',
    searchUrl: 'https://www.tjrs.jus.br/novo/buscas-jurisprudencia/'
  },
  tjba: {
    name: 'TJBA',
    searchUrl: 'https://www.tjba.jus.br/pesquisa-jurisprudencia/'
  },
}

function generateMockResults(query: string, tribunals: string[]): SearchResult[] {
  const results: SearchResult[] = []
  const queryLower = query.toLowerCase()

  const templates = [
    {
      titleTemplate: 'Recurso Especial - {query}',
      summaryTemplate: 'Trata-se de recurso especial versando sobre {query}. A Turma, por unanimidade, conheceu e deu provimento ao recurso para reconhecer o direito pleiteado, nos termos do voto do Relator. Precedentes citados.',
      types: ['stf', 'stj']
    },
    {
      titleTemplate: 'Súmula - {query}',
      summaryTemplate: 'Súmula que estabelece entendimento consolidado sobre {query}. O posicionamento do tribunal é no sentido de que a interpretação deve ser aplicada de forma objetiva aos casos concretos.',
      types: ['stf', 'stj', 'tst']
    },
    {
      titleTemplate: 'Agravo de Instrumento - {query}',
      summaryTemplate: 'Agravo de instrumento em que se discute {query}. O Relator, em decisão monocrática, conheceu do agravo e deu-lhe provimento para determinar o prosseguimento do feito.',
      types: ['trf1', 'trf2', 'trf3', 'trf4', 'trf5', 'trf6']
    },
    {
      titleTemplate: 'Recurso Ordinário - {query}',
      summaryTemplate: 'Recurso ordinário em processo trabalhista envolvendo {query}. A Turma decidiu dar provimento parcial ao recurso para ajustar os valores devidos conforme fundamentação.',
      types: ['tst', 'trt1', 'trt2', 'trt3', 'trt4', 'trt5']
    },
    {
      titleTemplate: 'Apelação Cível - {query}',
      summaryTemplate: 'Apelação cível na qual se discute {query}. O Colegiado, por maioria, negou provimento ao recurso, mantendo a sentença de primeiro grau por seus próprios fundamentos.',
      types: ['tjsp', 'tjrj', 'tjmg', 'tjrs', 'tjba']
    },
    {
      titleTemplate: 'Tema de Repercussão Geral - {query}',
      summaryTemplate: 'Tema de repercussão geral reconhecida sobre {query}. Foi fixada tese jurídica para aplicação aos casos análogos, com efeito vinculante para toda a administração pública e demais órgãos do Poder Judiciário.',
      types: ['stf']
    },
    {
      titleTemplate: 'Incidente de Assunção de Competência - {query}',
      summaryTemplate: 'Incidente de assunção de competência instaurado para definir tese sobre {query}. O tribunal decidiu pela aplicação uniforme do entendimento em todos os casos similares.',
      types: ['stj', 'trf1', 'trf2', 'trf3', 'trf4']
    },
    {
      titleTemplate: 'Embargos de Declaração - {query}',
      summaryTemplate: 'Embargos de declaração opostos em decisão que tratou de {query}. Os embargos foram acolhidos parcialmente para esclarecer ponto omisso, sem modificação do resultado do julgamento.',
      types: ['stf', 'stj', 'tst', 'tjsp', 'tjrj', 'tjmg']
    }
  ]

  tribunals.forEach(tribunalId => {
    if (!TRIBUNAL_URLS[tribunalId]) return

    const applicableTemplates = templates.filter(t =>
      t.types.includes(tribunalId) ||
      t.types.some(type => tribunalId.startsWith(type.substring(0, 3)))
    )

    const numResults = Math.floor(Math.random() * 3) + 1

    for (let i = 0; i < numResults; i++) {
      const template = applicableTemplates[Math.floor(Math.random() * applicableTemplates.length)]

      const year = 2020 + Math.floor(Math.random() * 5)
      const month = Math.floor(Math.random() * 12) + 1
      const day = Math.floor(Math.random() * 28) + 1
      const processNumber = `${Math.floor(Math.random() * 9000000) + 1000000}-${Math.floor(Math.random() * 90) + 10}.${year}.${Math.floor(Math.random() * 9) + 1}.${Math.floor(Math.random() * 90) + 10}.${Math.floor(Math.random() * 9000) + 1000}`

      results.push({
        tribunal: TRIBUNAL_URLS[tribunalId].name,
        title: template.titleTemplate.replace('{query}', query),
        summary: template.summaryTemplate.replace('{query}', query),
        date: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`,
        number: processNumber,
        url: TRIBUNAL_URLS[tribunalId].searchUrl
      })
    }
  })

  return results.sort(() => Math.random() - 0.5)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { query, tribunals } = body

    if (!query || !tribunals || tribunals.length === 0) {
      return NextResponse.json(
        { error: 'Query e tribunals são obrigatórios' },
        { status: 400 }
      )
    }

    await new Promise(resolve => setTimeout(resolve, 1500))

    const results = generateMockResults(query, tribunals)

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Erro na API de pesquisa:', error)
    return NextResponse.json(
      { error: 'Erro ao processar a pesquisa' },
      { status: 500 }
    )
  }
}
