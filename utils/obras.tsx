// obras.ts
export type WorksByCategory = {
  literarias: { name: string }[];
  audiovisuais: { name: string }[];
  cenicas: { name: string }[];
  visuais: { name: string }[];
  musicas: { name: string }[];
};

export type PasInfo = {
  nome: string;
  explanation: string;
  topics: string;
  tips: string;
  works: WorksByCategory;
};

export type PasInfoMap = {
  [key: string]: PasInfo;
};

export const pasWorks: { [key: string]: WorksByCategory } = {
  "PAS 1": {
    literarias: [
      { name: "Senhora minha, desde que vos vi – Afonso Fernandes" },
      { name: "Vamos, irmã, vamos dormir – Fernando Esquio" },
      { name: "Dom Fulano, que eu sei que tem fama de covarde – Dom Afonso Mendes de Besteiros" },
      { name: "Maria Peres se confessou dia desses – Fernão Velho" },
      { name: "Se amor não é qual é este sentimento? – Francesco Petrarca" },
      { name: "Mudam-se os tempos, mudam-se as vontades – Luís de Camões" },
      { name: "Ao desconcerto do mundo – Luís de Camões" },
      { name: "Carta a el-Rei Dom Manoel sobre o achamento do Brasil (trecho) – Pero Vaz de Caminha" },
      { name: "A Jesus Cristo Nosso Senhor – Gregório de Matos" },
      { name: "Envolver-se na confusão dos néscios para passar melhor a vida – Gregório de Matos" },
      { name: "O poeta descreve a Bahia – Gregório de Matos" },
      { name: "Declara-se temendo perder por ousado – Gregório de Matos" },
      { name: "Sermão de Santo Antônio aos peixes – Padre Antônio Vieira" },
      { name: "Torno a ver-vos, ó montes; o destino – Cláudio Manoel da Costa" },
      { name: "Leia à posteridade, ó pátrio Rio – Cláudio Manoel da Costa" },
      { name: "Caso pluvioso – Carlos Drummond de Andrade" },
      { name: "Felicidade clandestina – Clarice Lispector" }
    ],
    audiovisuais: [],
    cenicas: [
      { name: "A Pena e a Lei – Ariano Suassuna" },
      { name: "Antígona – Sófocles" }
    ],
    visuais: [],
    musicas: [
      { name: "Little Fugue in G minor – J. S. Bach" },
      { name: "Le jeu de Robin et Marion – Adam de la Halle" },
      { name: "São Pixinguinha – Emicida" },
      { name: "Série Brasileira: Batuque – Alberto Nepomuceno" },
      { name: "Nhanderú – Clarice Assad" },
      { name: "Platée – Jean-Philippe Rameau" },
      { name: "Rosa – Pixinguinha (versão Choro das Três)" },
      { name: "Muriquinho Piquinino – Clementina de Jesus" },
      { name: "Palmares 1999 – Natiruts" },
      { name: "Sol no peito – Nick Cruz" },
      { name: "Eu sou assim – Mirian Marques" },
      { name: "Recairei – Barões da Pisadinha" }
    ]
  },
  "PAS 2": {
    literarias: [
      { name: "A canção do africano – Castro Alves" },
      { name: "A Cartomante – Machado de Assis" },
      { name: "A escrava – Maria Firmina dos Reis" },
      { name: "A quadrilha de Jacob Patacho – Inglês de Souza" },
      { name: "Canto do Piaga – Gonçalves Dias" },
      { name: "Ismália – Alphonsus de Guimaraens" },
      { name: "Lembrança de morrer – Álvares de Azevedo" },
      { name: "Mal secreto – Raimundo Correia" },
      { name: "Memórias póstumas de Brás Cubas – Machado de Assis" },
      { name: "O assinalado – Cruz e Sousa" },
      { name: "O caso da vara – Machado de Assis" },
      { name: "Profissão de fé – Olavo Bilac" },
      { name: "Remorso Póstumo – Charles Baudelaire" },
      { name: "Sonhos – Manuel Maria Barbosa du Bocage" }
    ],
    audiovisuais: [
      { name: "A cidade é uma só? – Adirley Queirós" },
      { name: "Amazônia sem garimpo" },
      { name: "Artes & Matemática – Música nas esferas – TV Escola" },
      { name: "Como se calcula a taxa de eficácia de uma vacina, e por que não devemos compará-las" },
      { name: "Como se espalham as notícias falsas – Noah Tavlin" },
      { name: "Entenda de vez como funciona o motor do carro! – Manual do Mundo" },
      { name: "Eu só peço a Deus – Inquérito" },
      { name: "Histórias da fome no Brasil – ONU Brasil" },
      { name: "Quilombos do século XXI – Rádio e TV Justiça" },
      { name: "Vinte ideias para girar o mundo – Ailton Krenak" }
    ],
    cenicas: [
      { name: "Um inimigo do povo – Henrik Ibsen" },
      { name: "O Burguês Fidalgo – Molière" }
    ],
    visuais: [
      { name: "Estação Capela da Santa Ceia – Aleijadinho" },
      { name: "Suzana e os anciãos – Artemisia Gentileschi" },
      { name: "Execução de punição e açoitamento – Jean-Baptiste Debret" },
      { name: "Torre Eiffel – Georges Seurat" },
      { name: "A balsa da medusa – Théodore Géricault" }
    ],
    musicas: [
      { name: "Cabaça d’água – Alberto Salgado" },
      { name: "Capoeira e Carimbó – Tradições populares" },
      { name: "Cavalgada das Valquírias – Richard Wagner" },
      { name: "Cota não é esmola – Bia Ferreira" },
      { name: "Crab Canon – Johann Sebastian Bach" },
      { name: "Eu estou apaixonada por você – Gina Lobrista" },
      { name: "Flor amorosa – Joaquim Callado" },
      { name: "Inclassificáveis – Ney Matogrosso" },
      { name: "Mar de Brasília – Engels Espíritos" },
      { name: "Maria da Vila Matilde – Elza Soares" },
      { name: "Reisado do Pastoreio / Batuque - Dança de Negros – Lorenzo Fernandez" },
      { name: "Sal da Terra – Beto Guedes" },
      { name: "Tribunal do Feicebuqui – Tom Zé" }
    ]
  },
  "PAS 3": {
    literarias: [
      { name: "A gente combinamos de não morrer – Conceição Evaristo" },
      { name: "Desenredo – Guimarães Rosa" },
      { name: "Laços de Família – Clarice Lispector" },
      { name: "Elegia 1938 – Carlos Drummond de Andrade" },
      { name: "Um médico rural – Franz Kafka" },
      { name: "A próxima aldeia – Franz Kafka" },
      { name: "Reinvenção – Cecília Meireles" },
      { name: "A lágrima – Augusto dos Anjos" },
      { name: "Evocação do Recife: memória, escravidão e história – Manuel Bandeira" },
      { name: "O quinze – Raquel de Queiroz" },
      { name: "Casamento – Adélia Prado" },
      { name: "Ensinamento – Adélia Prado" },
      { name: "Quintal – Meimei Bastos" },
      { name: "Não vou mais lavar os pratos – Cristiane Sobral" },
      { name: "Instruções para chorar – Júlio Cortázar" },
      { name: "recomeço (s.m.) – Aka Poeta" },
      { name: "Rodofernália – Nicolas Behr" },
      { name: "Tecendo a manhã – João Cabral de Melo Neto" },
      { name: "Não as matem – Lima Barreto" },
      { name: "Qual o segredo da linguagem humana? – Eduardo Sklarz" },
      { name: "Poemas da Colonização – Oswald de Andrade" }
    ],
    audiovisuais: [
      { name: "Eclipse de Sobral: O dia em que o Brasil ajudou a ciência mundial" },
      { name: "Negro Drama – Racionais MC's" },
      { name: "Perfume Dela – Chinelo de Couro com Martinha do Coco" },
      { name: "Palácio Gustavo Capanema" },
      { name: "Eles não usam black-tie – Teatro Oficina" },
      { name: "Racismo ambiental: entenda essa luta – Canal Preto (2021)" }
    ],
    cenicas: [
      { name: "Eles não usam black-tie – Teatro Oficina" },
      { name: "Macunaíma – Mário de Andrade" }
    ],
    visuais: [
      { name: "Palácio Gustavo Capanema" },
      { name: "Grafite em São Paulo – Eduardo Kobra" }
    ],
    musicas: [
      { name: "Negro Drama – Racionais MC's" },
      { name: "Perfume Dela – Chinelo de Couro com Martinha do Coco" },
      { name: "Samba de Janeiro – Bellini" },
      { name: "Brasileirinho – Waldir Azevedo" },
      { name: "Tico-tico no fubá – Zequinha de Abreu" }
    ]
  }
};

export const pasInfo: PasInfoMap = {
  'PAS 1': {
    nome: 'PAS 1',
    explanation:
      'O PAS 1 é a primeira etapa da sua jornada rumo à UnB, astronauta! 🚀 Nessa fase, você vai mostrar que domina os conteúdos básicos da 1ª série do ensino médio, formando a base sólida para o restante do seu percurso. É o momento de consolidar fundamentos essenciais para o seu sucesso.',
    topics:
      'Linguagens e Códigos:\n' +
      '- Língua Portuguesa: interpretação de textos, gramática, análise linguística, coesão e coerência.\n' +
      '- Literatura: gêneros literários, Quinhentismo, Barroco, Arcadismo, e os principais autores dessas épocas.\n' +
      '- Filosofia: Pré-Socráticos, Sócrates, Platão, Aristóteles, Filosofia Helenística.\n\n' +
      'Ciências da Natureza:\n' +
      '- Biologia: bioquímica, citologia, metabolismo energético, ecologia.\n' +
      '- Química: química geral, propriedades da matéria, transformações físicas, misturas e separações, leis ponderais, tabela periódica, ligações químicas, estequiometria, química ambiental.\n' +
      '- Física: cinemática, dinâmica, hidrostática, estática, gravitação.\n\n' +
      'Matemática:\n' +
      '- Matemática básica, conjuntos, funções, função do 1º e 2º grau, função exponencial, logaritmo, progressões aritmética e geométrica, geometria plana.\n\n' +
      'Ciências Humanas:\n' +
      '- História: Idade Antiga (Grécia e Roma), Idade Média, Renascimento, Reformas Religiosas, Idade Moderna (Absolutismo, Mercantilismo, Liberalismo, Iluminismo), Brasil Colonial.\n' +
      '- Geografia: regionalização, geografia urbana, demografia, geografia agrária, cartografia, geografia ambiental.',
    tips:
      'Dica de astronauta: fortaleça seu entendimento dos conceitos fundamentais e pratique bastante a leitura crítica de diferentes tipos de textos. O PAS 1 não cobra obras literárias obrigatórias, mas ter contato com textos variados vai ampliar sua capacidade de interpretação e análise, habilidades essenciais para todas as provas.',
    works: pasWorks['PAS 1'],
  },
  'PAS 2': {
    nome: 'PAS 2',
    explanation:
      'Parabéns por alcançar a segunda órbita do conhecimento! 🪐 No PAS 2, você vai aprofundar seus estudos sobre os conteúdos da 2ª série do ensino médio, consolidando temas importantes e mostrando maturidade no raciocínio e análise crítica.',
    topics:
      'Linguagens e Códigos:\n' +
      '- Língua Portuguesa: morfossintaxe do período simples e composto, pontuação, semântica, tipos e gêneros textuais, interpretação de texto.\n' +
      '- Literatura: Romantismo, Realismo, Naturalismo, Parnasianismo, Simbolismo.\n\n' +
      'Ciências da Natureza:\n' +
      '- Biologia: taxonomia, zoologia, microbiologia, botânica.\n' +
      '- Química: química inorgânica, soluções, termoquímica.\n' +
      '- Física: termologia, óptica, ondulatória.\n\n' +
      'Matemática:\n' +
      '- Função trigonométrica, geometria espacial, análise combinatória, probabilidade, estatística.\n\n' +
      'Ciências Humanas:\n' +
      '- História: Brasil Império, Revolução Industrial, Revolução Francesa, Período Napoleônico, Europa no Século XIX, América no Século XIX, neocolonialismo e imperialismo.\n' +
      '- Geografia: fases do capitalismo, industrialização, estruturas produtivas, regionalização, geografia urbana, geografia agrária e espaço rural.',
    tips:
      'Dica de astronauta: estude com atenção as obras literárias obrigatórias, destacando personagens, temas centrais e contextos histórico-sociais. Desenvolva a leitura ativa, anotando ideias principais e fazendo conexões entre textos e contexto. Além disso, resolva muitos exercícios para fixar os conceitos matemáticos e científicos.',
    works: pasWorks['PAS 2'],
  },
  'PAS 3': {
    nome: 'PAS 3',
    explanation:
      'Você está prestes a pousar na UnB! 🌍 O PAS 3 é a etapa decisiva que avalia todo o conhecimento da 3ª série do ensino médio e sua capacidade de análise avançada. Prepare-se para demonstrar domínio e segurança para essa missão final!',
    topics:
      'Linguagens e Códigos:\n' +
      '- Língua Portuguesa: análise sintática, pontuação, semântica, tipologias e gêneros textuais, interpretação de texto.\n' +
      '- Literatura: vanguardas europeias, fases do Modernismo, literatura contemporânea.\n\n' +
      'Ciências da Natureza:\n' +
      '- Biologia: bioquímica, citologia, genética, biotecnologia, origem da vida e evolução, histologia animal, fisiologia humana.\n' +
      '- Química: química orgânica, termoquímica, cinética química, equilíbrio químico, eletroquímica, radioatividade.\n' +
      '- Física: eletrostática, eletrodinâmica, eletromagnetismo, física moderna.\n\n' +
      'Matemática:\n' +
      '- Geometria analítica, números complexos, polinômios, matrizes e determinantes, sistemas lineares.\n\n' +
      'Ciências Humanas:\n' +
      '- História: 1ª Guerra Mundial, totalitarismo (nazismo, fascismo, franquismo), crise de 1929, 2ª Guerra Mundial, Guerra Fria, história do Brasil (República Velha, Era Vargas, República Populista, Ditadura Militar).\n' +
      '- Geografia: ordens mundiais, capitalismo e globalização, blocos econômicos, geopolítica.',
    tips:
      'Dica de astronauta: aprofunde seus estudos nas obras literárias, focando em temas, estilo do autor, contexto histórico e relevância social. Pratique redações com temas atuais e argumentativos para ganhar confiança. Também revise bastante as disciplinas exatas e naturais para estar afiado no dia da prova.',
    works: pasWorks['PAS 3'],
  },
};
