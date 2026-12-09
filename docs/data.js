// Conteúdo estático do app: áreas, cartas, exercícios, alimentos, livros, conquistas e loja.

const AREAS = {
  sono: { name: 'Sono', icon: '🌙' },
  agua: { name: 'Água', icon: '💧' },
  exercicio: { name: 'Exercício', icon: '💪' },
  mente: { name: 'Mente', icon: '🧠' },
  tela: { name: 'Tempo de tela', icon: '📵' },
  banho: { name: 'Banho frio', icon: '🚿' },
  estudo: { name: 'Estudo', icon: '🎓' },
  aprender: { name: 'Aprender', icon: '🧩' },
  leitura: { name: 'Leitura', icon: '📖' },
  treino: { name: 'Treino', icon: '🏋️' },
  coracao: { name: 'Coração', icon: '❤️‍🩹' },
  casa: { name: 'Casa', icon: '🏠' },
  grana: { name: 'Dinheiro', icon: '💰' },
  social: { name: 'Social', icon: '🤝' },
  tenis: { name: 'Tênis', icon: '🎾' },
  claude: { name: 'Claude e IA', icon: '🤖' },
  projeto: { name: 'Projeto extra', icon: '🚀' },
  mundo: { name: 'Conhecimento', icon: '🌍' },
  custom: { name: 'Pessoal', icon: '⭐' },
};

// Áreas do programa base (perguntadas no início)
const CORE_AREAS = ['sono', 'agua', 'exercicio', 'mente', 'tela', 'banho'];

// Biblioteca de missões prontas.
// m: [início, + por semana, máximo, mínimo] em minutos, e tpl(minutos) gera o título. Essas missões encolhem
// sozinhas quando o dia não tem tempo (dias de trabalho, "dia corrido").
// Sem m: missão fixa, com t (título), min (minutos aproximados; 0 = feita ao longo do dia) e d (dificuldade, opcional).
// days: dias da semana em que aparece (0 = domingo). Sem days: todo dia.
const LIBRARY = [
  { k: 'estudo-bloco', area: 'estudo', m: [25, 5, 90, 15], tpl: m => `Estudar ${m} min sem celular por perto`, link: 'foco', rec: true, days: [1, 2, 3, 4, 5, 6] },
  { k: 'estudo-revisar', area: 'estudo', t: 'Revisar por 10 min o que estudou ontem', min: 10 },
  { k: 'estudo-resumo', area: 'estudo', t: 'Escrever 3 frases sobre o que aprendeu hoje', min: 5, link: 'diario' },
  { k: 'estudo-plano', area: 'estudo', t: 'Escolher a tarefa de estudo mais importante de amanhã', min: 5 },

  { k: 'aprender-pratica', area: 'aprender', m: [15, 5, 45, 10], tpl: m => `Praticar uma habilidade nova por ${m} min`, link: 'foco', rec: true, days: [2, 4, 6, 0] },
  { k: 'aprender-idioma', area: 'aprender', m: [10, 2, 30, 5], tpl: m => `Idioma: ${m} min (app, aula ou podcast)` },
  { k: 'aprender-aula', area: 'aprender', t: 'Assistir uma aula ou vídeo que te ensine algo', min: 20 },
  { k: 'aprender-podcast', area: 'aprender', t: 'Ouvir um podcast educativo (vale no trânsito)', min: 0, d: 1 },

  { k: 'leitura-noite', area: 'leitura', t: 'Ler 10 min na cama em vez de usar o celular', min: 10, rec: true },
  { k: 'leitura-paginas', area: 'leitura', m: [15, 4, 60, 5], tpl: m => `Ler ${Math.max(3, Math.round(m / 1.5))} páginas de um livro`, link: 'livros' },
  { k: 'leitura-anotar', area: 'leitura', t: 'Anotar uma ideia do que você leu', min: 5 },

  { k: 'treino-forca', area: 'treino', m: [35, 5, 75, 20], tpl: m => `Treino de força: ${m} min`, link: 'treino', rec: true, days: [1, 3, 5, 6] },
  { k: 'treino-passos', area: 'treino', t: 'Caminhar 7 mil passos (somando o dia todo)', min: 0, d: 2 },
  { k: 'treino-alongar', area: 'treino', t: 'Alongar 10 min', min: 10 },
  { k: 'treino-proteina', area: 'treino', t: 'Comer proteína em todas as refeições', min: 0, d: 2 },

  { k: 'coracao-conversar', area: 'coracao', t: 'Conversar de verdade com um amigo ou alguém da família', min: 10, d: 2, rec: true },
  { k: 'coracao-sentir', area: 'coracao', t: 'Escrever como você está se sentindo hoje', min: 10, link: 'diario' },
  { k: 'coracao-sol', area: 'coracao', t: 'Sair de casa e pegar sol por 15 min', min: 15 },
  { k: 'coracao-voce', area: 'coracao', t: 'Fazer uma coisa só por diversão, sem culpa', min: 30, days: [5, 6, 0] },

  { k: 'casa-cozinhar', area: 'casa', t: 'Cozinhar uma refeição de verdade (faça a mais para marmita)', min: 40, d: 2, rec: true, days: [0, 6] },
  { k: 'casa-cama', area: 'casa', t: 'Arrumar a cama ao acordar', min: 2 },
  { k: 'casa-arrumar', area: 'casa', t: '10 min de arrumação na casa', min: 10 },
  { k: 'casa-louca', area: 'casa', t: 'Dormir com a pia limpa', min: 10 },
  { k: 'casa-roupa', area: 'casa', t: 'Cuidar da roupa da semana (lavar, estender, guardar)', min: 30, days: [6] },

  { k: 'grana-gastos', area: 'grana', t: 'Anotar todos os gastos do dia', min: 5, rec: true },
  { k: 'grana-impulso', area: 'grana', t: 'Dia sem delivery e sem compra por impulso', min: 0, d: 2 },
  { k: 'grana-guardar', area: 'grana', t: 'Separar um valor para guardar, mesmo que pequeno', min: 5 },

  { k: 'social-msg', area: 'social', t: 'Mandar mensagem para alguém de quem você gosta', min: 5 },
  { k: 'social-sair', area: 'social', t: 'Fazer algo fora de casa com outras pessoas', min: 120, d: 3, days: [5, 6, 0] },
  { k: 'social-novo', area: 'social', t: 'Puxar conversa com alguém novo', min: 5, d: 2 },

  // Plano pessoal: tênis, Claude, projeto de renda extra, conhecimento geral
  { k: 'tenis-forca', area: 'tenis', m: [30, 5, 60, 15], tpl: m => `Força para o tênis: ${m} min (treino pronto)`, link: 'treino', days: [1, 3, 5] },
  { k: 'tenis-jogar', area: 'tenis', t: 'Jogar ou bater bola de tênis', min: 60, d: 3, days: [2, 4, 6], link: 'tenis' },
  { k: 'tenis-mob', area: 'tenis', t: 'Mobilidade de ombro, quadril e tornozelo (10 min)', min: 10, days: [0, 2, 4, 6] },
  { k: 'claude-estudo', area: 'claude', m: [20, 5, 60, 10], tpl: m => `Aprender sobre o Claude: ${m} min (testar, ler, assistir)`, link: 'foco', days: [1, 2, 3, 4, 5] },
  { k: 'projeto-passo', area: 'projeto', m: [30, 5, 90, 15], tpl: m => `Projeto: ${m} min em “${typeof nextStep === 'function' ? nextStep() : 'próximo passo'}”`, link: 'projeto', days: [1, 2, 3, 4, 5, 6] },
  { k: 'mundo-algo', area: 'mundo', t: 'Aprender uma coisa sobre o mundo (artigo, vídeo ou podcast)', min: 15 },
  { k: 'leitura-game', area: 'leitura', m: [10, 2, 30, 5], tpl: m => `Ler ${Math.max(3, Math.round(m / 1.5))} páginas antes do videogame`, link: 'livros' },
  { k: 'casa-receita', area: 'casa', t: 'Cozinhar uma receita nova no almoço', min: 45, d: 2, days: [3] },
];
const LIB_GROUPS = ['tenis', 'claude', 'projeto', 'mundo', 'estudo', 'aprender', 'leitura', 'treino', 'coracao', 'casa', 'grana', 'social'];
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

// Finanças: situação do usuário define o tamanho das metas.
// weekend/save = % da renda mensal (limite do fim de semana / quanto guardar por mês); def = valores quando a renda não é informada.
const FIN_MODES = {
  quebrado: { icon: '🆘', name: 'Sem dinheiro / com dívidas', desc: 'Foco em parar de afundar, negociar e sair das dívidas. Metas pequenas, sem culpa.', weekend: 0.03, save: 0, def: { weekend: 50, save: 10 } },
  apertado: { icon: '😬', name: 'Apertado', desc: 'Sem dívidas sérias, mas o dinheiro mal fecha o mês.', weekend: 0.05, save: 0.05, def: { weekend: 100, save: 25 } },
  estavel: { icon: '🙂', name: 'Estável', desc: 'As contas fecham. Hora de montar uma reserva.', weekend: 0.08, save: 0.10, def: { weekend: 150, save: 50 } },
  sobrando: { icon: '🚀', name: 'Sobrando dinheiro', desc: 'Sobra todo mês. Metas maiores para guardar e fazer o dinheiro render.', weekend: 0.10, save: 0.20, def: { weekend: 250, save: 100 } },
};

const SPEND_CATS = ['🛒 Mercado', '🍔 Comida fora / delivery', '🚌 Transporte', '🧾 Contas', '🎉 Lazer', '🛍️ Compras', '📦 Outros'];

const RECOVERY_STEPS = [
  { t: 'Respire: dívida é um problema de matemática, não de caráter', d: 'Muita gente passa por isso, principalmente depois de uma mudança grande de vida. O plano é sair aos poucos.' },
  { t: 'Liste todas as dívidas', d: 'Cadastre aqui cada uma: para quem deve, quanto falta e os juros, se souber. Ver tudo num lugar tira o peso do “não sei quanto devo”.' },
  { t: 'Descubra quanto entra e quanto sai', d: 'Registre os gastos por uma semana. Você vai ver para onde o dinheiro está indo.' },
  { t: 'Corte o que não é essencial por um tempo', d: 'Assinaturas, delivery, compras por impulso. É temporário: só até respirar.' },
  { t: 'Priorize contas básicas', d: 'Moradia, luz, água e comida vêm antes de qualquer dívida.' },
  { t: 'Negocie', d: 'Credores costumam aceitar descontos grandes para receber. Veja o app do banco, o site do credor e os feirões oficiais de renegociação. Nunca pague taxa antecipada para “limpar o nome”.' },
  { t: 'Ataque uma dívida de cada vez', d: 'Pague o mínimo em todas e jogue o que sobrar na menor (bola de neve) ou na de juros mais altos. O app marca qual focar.' },
  { t: 'Monte uma mini-reserva', d: 'Mesmo R$ 10 por semana. Ela evita que um imprevisto vire dívida nova.' },
  { t: 'Busque uma renda extra', d: 'Vender coisas paradas, um bico, um freela. Cada real extra vai direto para a dívida-foco.' },
];


const DIFF = { 1: 'Fácil', 2: 'Médio', 3: 'Difícil' };

const RANKS = [
  { min: 1, name: 'Bronze', frame: 'bronze' },
  { min: 5, name: 'Prata', frame: 'prata' },
  { min: 10, name: 'Ouro', frame: 'ouro' },
  { min: 15, name: 'Platina', frame: 'platina' },
  { min: 20, name: 'Diamante', frame: 'diamante' },
  { min: 30, name: 'Mestre', frame: 'mestre' },
];

const CARD_CATS = ['Confiança', 'Força', 'Disciplina', 'Sabedoria', 'Foco'];

const CARDS = [
  { id: 1, cat: 'Disciplina', r: 'comum', text: 'Você não precisa de vontade. Precisa de um próximo passo pequeno.' },
  { id: 2, cat: 'Disciplina', r: 'comum', text: 'Feito hoje vale mais que perfeito amanhã.' },
  { id: 3, cat: 'Disciplina', r: 'raro', text: 'A motivação te faz começar. O hábito te faz continuar.' },
  { id: 4, cat: 'Disciplina', r: 'epico', text: 'Dias ruins também contam. Faça a versão mínima e siga.' },
  { id: 5, cat: 'Disciplina', r: 'lendario', text: 'Quem você será em 66 dias está sendo decidido agora.' },
  { id: 6, cat: 'Foco', r: 'comum', text: 'Uma coisa de cada vez. A pressa divide, o foco multiplica.' },
  { id: 7, cat: 'Foco', r: 'comum', text: 'Desligue o barulho por 25 minutos. Veja o que acontece.' },
  { id: 8, cat: 'Foco', r: 'raro', text: 'Sua atenção é o recurso mais disputado do mundo. Escolha onde gastá-la.' },
  { id: 9, cat: 'Foco', r: 'epico', text: 'O celular pode esperar. A sua vida, não.' },
  { id: 10, cat: 'Foco', r: 'lendario', text: 'Profundidade vence volume. Faça menos coisas, melhor.' },
  { id: 11, cat: 'Força', r: 'comum', text: 'O desconforto de hoje é a força de amanhã.' },
  { id: 12, cat: 'Força', r: 'comum', text: 'Cada repetição é um voto no tipo de pessoa que você quer ser.' },
  { id: 13, cat: 'Força', r: 'raro', text: 'Você já sobreviveu a todos os seus piores dias. Esse também passa.' },
  { id: 14, cat: 'Força', r: 'epico', text: 'A água fria não fica mais quente. Você é que fica mais forte.' },
  { id: 15, cat: 'Força', r: 'lendario', text: 'Força não é nunca cair. É levantar mais rápido a cada vez.' },
  { id: 16, cat: 'Confiança', r: 'comum', text: 'Confiança é uma promessa cumprida consigo mesmo, repetida.' },
  { id: 17, cat: 'Confiança', r: 'comum', text: 'Você não está atrasado. Está exatamente no seu dia 1.' },
  { id: 18, cat: 'Confiança', r: 'raro', text: 'Pare de esperar se sentir pronto. Ninguém se sente.' },
  { id: 19, cat: 'Confiança', r: 'epico', text: 'A opinião que mais importa é a de quem acorda com você todo dia.' },
  { id: 20, cat: 'Confiança', r: 'lendario', text: 'Você é a prova viva de que é possível recomeçar.' },
  { id: 21, cat: 'Sabedoria', r: 'comum', text: 'Pequenas melhorias diárias somam resultados enormes.' },
  { id: 22, cat: 'Sabedoria', r: 'comum', text: 'Durma bem. Quase tudo fica mais fácil depois de uma boa noite.' },
  { id: 23, cat: 'Sabedoria', r: 'raro', text: 'O ambiente vence a força de vontade. Mude o ambiente.' },
  { id: 24, cat: 'Sabedoria', r: 'epico', text: 'Não quebre a corrente duas vezes seguidas. Uma falha é acidente; duas, é começo de hábito.' },
  { id: 25, cat: 'Sabedoria', r: 'lendario', text: 'Você não sobe ao nível das suas metas. Cai ao nível dos seus sistemas.' },
  { id: 26, cat: 'Disciplina', r: 'comum', text: 'Arrume a cama. Ganhe a primeira vitória do dia.' },
  { id: 27, cat: 'Foco', r: 'comum', text: 'Escreva a tarefa mais importante. Faça-a antes de abrir qualquer app.' },
  { id: 28, cat: 'Força', r: 'raro', text: 'Treinar cansado ensina mais que treinar animado.' },
  { id: 29, cat: 'Confiança', r: 'comum', text: 'Comemore o progresso, não só a linha de chegada.' },
  { id: 30, cat: 'Sabedoria', r: 'raro', text: 'Beba água antes de decidir que está com fome, cansado ou triste.' },
];

const RARITY = { comum: 'Comum', raro: 'Rara', epico: 'Épica', lendario: 'Lendária' };

const EXERCISES = [
  { n: 'Flexão de braço', m: 'Peito', e: 'nenhum' },
  { n: 'Flexão inclinada', m: 'Peito', e: 'nenhum' },
  { n: 'Flexão diamante', m: 'Tríceps', e: 'nenhum' },
  { n: 'Mergulho no banco', m: 'Tríceps', e: 'nenhum' },
  { n: 'Agachamento livre', m: 'Pernas', e: 'nenhum' },
  { n: 'Afundo', m: 'Pernas', e: 'nenhum' },
  { n: 'Agachamento búlgaro', m: 'Pernas', e: 'nenhum' },
  { n: 'Elevação de panturrilha', m: 'Panturrilha', e: 'nenhum' },
  { n: 'Ponte de glúteo', m: 'Glúteos', e: 'nenhum' },
  { n: 'Prancha', m: 'Abdômen', e: 'nenhum' },
  { n: 'Abdominal supra', m: 'Abdômen', e: 'nenhum' },
  { n: 'Abdominal bicicleta', m: 'Abdômen', e: 'nenhum' },
  { n: 'Elevação de pernas', m: 'Abdômen', e: 'nenhum' },
  { n: 'Prancha lateral', m: 'Abdômen', e: 'nenhum' },
  { n: 'Polichinelo', m: 'Cardio', e: 'nenhum' },
  { n: 'Burpee', m: 'Corpo todo', e: 'nenhum' },
  { n: 'Escalador (mountain climber)', m: 'Cardio', e: 'nenhum' },
  { n: 'Corrida', m: 'Cardio', e: 'nenhum' },
  { n: 'Caminhada', m: 'Cardio', e: 'nenhum' },
  { n: 'Pular corda', m: 'Cardio', e: 'corda' },
  { n: 'Superman', m: 'Costas', e: 'nenhum' },
  { n: 'Barra fixa', m: 'Costas', e: 'barra' },
  { n: 'Barra australiana', m: 'Costas', e: 'barra' },
  { n: 'Supino reto', m: 'Peito', e: 'academia' },
  { n: 'Supino inclinado com halteres', m: 'Peito', e: 'halteres' },
  { n: 'Crucifixo', m: 'Peito', e: 'halteres' },
  { n: 'Puxada frontal', m: 'Costas', e: 'academia' },
  { n: 'Remada curvada', m: 'Costas', e: 'academia' },
  { n: 'Remada unilateral', m: 'Costas', e: 'halteres' },
  { n: 'Levantamento terra', m: 'Posterior', e: 'academia' },
  { n: 'Stiff', m: 'Posterior', e: 'academia' },
  { n: 'Agachamento com barra', m: 'Pernas', e: 'academia' },
  { n: 'Leg press', m: 'Pernas', e: 'academia' },
  { n: 'Cadeira extensora', m: 'Pernas', e: 'academia' },
  { n: 'Mesa flexora', m: 'Posterior', e: 'academia' },
  { n: 'Desenvolvimento', m: 'Ombros', e: 'halteres' },
  { n: 'Elevação lateral', m: 'Ombros', e: 'halteres' },
  { n: 'Rosca direta', m: 'Bíceps', e: 'halteres' },
  { n: 'Rosca martelo', m: 'Bíceps', e: 'halteres' },
  { n: 'Tríceps na polia', m: 'Tríceps', e: 'academia' },
  { n: 'Tríceps francês', m: 'Tríceps', e: 'halteres' },
  { n: 'Bicicleta ergométrica', m: 'Cardio', e: 'academia' },
  { n: 'Alongamento geral', m: 'Mobilidade', e: 'nenhum' },
  { n: 'Yoga', m: 'Mobilidade', e: 'nenhum' },
];

// kcal, proteína, carboidrato, gordura por porção
const FOODS = [
  { n: 'Arroz branco (4 col. sopa)', k: 160, p: 3, c: 35, f: 0 },
  { n: 'Arroz integral (4 col. sopa)', k: 150, p: 3, c: 31, f: 1 },
  { n: 'Feijão (1 concha)', k: 105, p: 7, c: 19, f: 1 },
  { n: 'Peito de frango grelhado (100 g)', k: 165, p: 31, c: 0, f: 4 },
  { n: 'Carne bovina magra (100 g)', k: 220, p: 27, c: 0, f: 12 },
  { n: 'Carne moída (100 g)', k: 250, p: 26, c: 0, f: 16 },
  { n: 'Filé de peixe (100 g)', k: 120, p: 23, c: 0, f: 3 },
  { n: 'Ovo cozido (1 un.)', k: 75, p: 6, c: 1, f: 5 },
  { n: 'Ovo frito (1 un.)', k: 95, p: 6, c: 1, f: 7 },
  { n: 'Pão francês (1 un.)', k: 135, p: 4, c: 28, f: 1 },
  { n: 'Pão integral (2 fatias)', k: 130, p: 6, c: 22, f: 2 },
  { n: 'Tapioca (1 média)', k: 140, p: 0, c: 35, f: 0 },
  { n: 'Cuscuz (1 pedaço)', k: 140, p: 3, c: 30, f: 1 },
  { n: 'Batata cozida (100 g)', k: 85, p: 2, c: 20, f: 0 },
  { n: 'Batata-doce (100 g)', k: 90, p: 2, c: 21, f: 0 },
  { n: 'Macarrão cozido (1 prato raso)', k: 220, p: 8, c: 43, f: 1 },
  { n: 'Salada de folhas (1 prato)', k: 20, p: 1, c: 3, f: 0 },
  { n: 'Tomate (1 un.)', k: 20, p: 1, c: 4, f: 0 },
  { n: 'Brócolis (1 xícara)', k: 30, p: 3, c: 6, f: 0 },
  { n: 'Banana (1 un.)', k: 90, p: 1, c: 23, f: 0 },
  { n: 'Maçã (1 un.)', k: 70, p: 0, c: 19, f: 0 },
  { n: 'Laranja (1 un.)', k: 60, p: 1, c: 15, f: 0 },
  { n: 'Mamão (1 fatia)', k: 55, p: 1, c: 14, f: 0 },
  { n: 'Abacate (2 col. sopa)', k: 80, p: 1, c: 4, f: 7 },
  { n: 'Açaí com granola (300 ml)', k: 480, p: 6, c: 75, f: 17 },
  { n: 'Leite integral (1 copo)', k: 120, p: 6, c: 10, f: 6 },
  { n: 'Leite desnatado (1 copo)', k: 70, p: 7, c: 10, f: 0 },
  { n: 'Iogurte natural (1 pote)', k: 100, p: 6, c: 8, f: 5 },
  { n: 'Queijo minas (1 fatia)', k: 70, p: 5, c: 1, f: 5 },
  { n: 'Queijo muçarela (2 fatias)', k: 110, p: 7, c: 1, f: 9 },
  { n: 'Presunto (2 fatias)', k: 60, p: 8, c: 1, f: 3 },
  { n: 'Requeijão (1 col. sopa)', k: 55, p: 2, c: 1, f: 5 },
  { n: 'Manteiga (1 col. chá)', k: 35, p: 0, c: 0, f: 4 },
  { n: 'Pasta de amendoim (1 col. sopa)', k: 95, p: 4, c: 3, f: 8 },
  { n: 'Aveia (2 col. sopa)', k: 75, p: 3, c: 13, f: 1 },
  { n: 'Granola (3 col. sopa)', k: 130, p: 3, c: 20, f: 4 },
  { n: 'Whey protein (1 scoop)', k: 120, p: 24, c: 3, f: 2 },
  { n: 'Castanhas (30 g)', k: 180, p: 5, c: 6, f: 16 },
  { n: 'Café sem açúcar (1 xícara)', k: 2, p: 0, c: 0, f: 0 },
  { n: 'Café com açúcar (1 xícara)', k: 40, p: 0, c: 10, f: 0 },
  { n: 'Suco de laranja (1 copo)', k: 110, p: 2, c: 26, f: 0 },
  { n: 'Refrigerante (1 lata)', k: 140, p: 0, c: 37, f: 0 },
  { n: 'Cerveja (1 lata)', k: 150, p: 1, c: 13, f: 0 },
  { n: 'Pizza (1 fatia)', k: 280, p: 12, c: 32, f: 11 },
  { n: 'Hambúrguer (1 sanduíche)', k: 500, p: 25, c: 40, f: 26 },
  { n: 'Batata frita (porção média)', k: 340, p: 4, c: 44, f: 17 },
  { n: 'Coxinha (1 un.)', k: 300, p: 9, c: 30, f: 16 },
  { n: 'Pão de queijo (3 un.)', k: 200, p: 5, c: 24, f: 9 },
  { n: 'Chocolate (1 barra 25 g)', k: 135, p: 2, c: 15, f: 8 },
  { n: 'Sorvete (1 bola)', k: 140, p: 2, c: 17, f: 7 },
  { n: 'Bolo simples (1 fatia)', k: 250, p: 4, c: 38, f: 9 },
  { n: 'Lasanha (1 pedaço)', k: 400, p: 20, c: 35, f: 20 },
  { n: 'Strogonoff de frango (1 concha)', k: 230, p: 18, c: 6, f: 15 },
  { n: 'Farofa (2 col. sopa)', k: 110, p: 1, c: 15, f: 5 },
];

const BOOKS = [
  {
    t: 'Hábitos Atômicos', a: 'James Clear',
    ideas: [
      'Melhorar 1% ao dia gera um efeito composto enorme ao longo de meses.',
      'Foque em quem você quer se tornar (identidade), não só no resultado.',
      'Para criar um hábito: torne-o óbvio, atraente, fácil e satisfatório.',
      'Para largar um hábito: faça o contrário — invisível, sem graça, difícil e insatisfatório.',
      'Comece com uma versão de dois minutos do hábito e só depois aumente.',
    ],
  },
  {
    t: 'O Poder do Hábito', a: 'Charles Duhigg',
    ideas: [
      'Todo hábito segue um ciclo: gatilho, rotina e recompensa.',
      'Para mudar um hábito, mantenha o gatilho e a recompensa e troque a rotina.',
      'Alguns "hábitos-chave", como exercício, puxam outras mudanças junto.',
      'Acreditar que a mudança é possível, muitas vezes em grupo, ajuda a mantê-la.',
    ],
  },
  {
    t: 'Mindset', a: 'Carol S. Dweck',
    ideas: [
      'Mentalidade fixa: acreditar que talento é imutável. Mentalidade de crescimento: acreditar que ele se desenvolve.',
      'Elogie o esforço e a estratégia, não a inteligência ou o talento.',
      'Erros são informação sobre o que ajustar, não um veredito sobre quem você é.',
      'Acrescente "ainda" às frases: "eu não consigo... ainda".',
    ],
  },
  {
    t: 'Trabalho Focado', a: 'Cal Newport',
    ideas: [
      'Trabalho profundo é concentração sem distrações em tarefas difíceis — e está ficando raro e valioso.',
      'Agende blocos de foco no calendário como compromissos.',
      'Aceite o tédio: se toda pausa vira celular, o cérebro perde a capacidade de focar.',
      'Reduza o trabalho raso (e-mails, mensagens) a janelas definidas.',
    ],
  },
  {
    t: 'Essencialismo', a: 'Greg McKeown',
    ideas: [
      'Menos, porém melhor: escolha poucas coisas que realmente importam.',
      'Se não é um "sim, claro!", então é um "não".',
      'Toda escolha tem um custo; dizer não a algo é dizer sim a outra coisa.',
      'Crie rotinas que tornem o essencial automático.',
    ],
  },
  {
    t: 'Por que Nós Dormimos', a: 'Matthew Walker',
    ideas: [
      'Adultos precisam, em geral, de 7 a 9 horas de sono por noite.',
      'Horários regulares de dormir e acordar são o ajuste mais poderoso.',
      'Quarto escuro, fresco e sem telas ajuda a pegar no sono.',
      'Cafeína e álcool atrapalham a qualidade do sono mais do que parece.',
    ],
  },
  {
    t: 'A Coragem de Não Agradar', a: 'Kishimi & Koga',
    ideas: [
      'Você não é prisioneiro do seu passado; o que importa é o que faz agora.',
      'Separe as tarefas: o que os outros pensam de você é tarefa deles.',
      'Liberdade inclui aceitar que algumas pessoas não vão gostar de você.',
      'Contribuir com os outros é uma fonte real de sentido.',
    ],
  },
];

const JOURNAL_PROMPTS = [
  'Pelo que você é grato hoje? Liste três coisas.',
  'Qual foi a sua maior vitória de hoje, mesmo que pequena?',
  'O que te tirou do foco hoje e como evitar amanhã?',
  'Como você quer se sentir no fim do dia de amanhã?',
  'Que hábito está mais difícil agora? Por quê?',
  'Escreva uma carta curta para você daqui a 66 dias.',
  'O que você faria hoje se não tivesse medo de errar?',
];

const ACHIEVEMENTS = [
  { id: 'first', icon: '🌱', name: 'Primeiro passo', desc: 'Complete sua primeira missão', test: s => s.stats.questsDone >= 1 },
  { id: 'q50', icon: '🎯', name: 'Caçador de missões', desc: 'Complete 50 missões', test: s => s.stats.questsDone >= 50 },
  { id: 'q250', icon: '🏹', name: 'Implacável', desc: 'Complete 250 missões', test: s => s.stats.questsDone >= 250 },
  { id: 's3', icon: '🔥', name: 'Aquecendo', desc: 'Sequência de 3 dias', test: s => s.bestStreak >= 3 },
  { id: 's7', icon: '⚡', name: 'Uma semana', desc: 'Sequência de 7 dias', test: s => s.bestStreak >= 7 },
  { id: 's21', icon: '🌋', name: '21 dias', desc: 'Sequência de 21 dias', test: s => s.bestStreak >= 21 },
  { id: 's66', icon: '👑', name: 'Renascido', desc: 'Sequência de 66 dias', test: s => s.bestStreak >= 66 },
  { id: 'l5', icon: '🥈', name: 'Nível 5', desc: 'Chegue ao nível 5', test: s => levelInfo(s.xp).level >= 5 },
  { id: 'l10', icon: '🥇', name: 'Nível 10', desc: 'Chegue ao nível 10', test: s => levelInfo(s.xp).level >= 10 },
  { id: 'l20', icon: '💎', name: 'Nível 20', desc: 'Chegue ao nível 20', test: s => levelInfo(s.xp).level >= 20 },
  { id: 'j10', icon: '📓', name: 'Escritor', desc: '10 entradas no diário', test: s => s.journal.length >= 10 },
  { id: 'w10', icon: '🏋️', name: 'Ferro', desc: '10 treinos registrados', test: s => s.workouts.length >= 10 },
  { id: 'f300', icon: '⏱️', name: 'Mente afiada', desc: '300 minutos de foco', test: s => sum(s.focus, 'min') >= 300 },
  { id: 'm100', icon: '🧘', name: 'Zen', desc: '100 minutos de meditação', test: s => sum(s.meditation, 'min') >= 100 },
  { id: 'c15', icon: '🃏', name: 'Colecionador', desc: 'Colete 15 cartas', test: s => s.cards.length >= 15 },
  { id: 'c30', icon: '🗂️', name: 'Coleção completa', desc: 'Colete todas as cartas', test: s => s.cards.length >= CARDS.length },
  { id: 'b3', icon: '📚', name: 'Leitor', desc: 'Leia 3 resumos de livros', test: s => s.booksRead.length >= 3 },
  { id: 'p5', icon: '🏆', name: 'Perfeccionista', desc: '5 dias perfeitos', test: s => Object.values(s.days).filter(r => r.bonus).length >= 5 },
  { id: 'light', icon: '😮‍💨', name: 'Não zerou', desc: 'Manter a sequência num dia corrido', test: s => Object.values(s.days).some(r => r.light && r.snap && r.snap.n && r.snap.done / r.snap.n >= 0.7) },
  { id: 'rotina', icon: '🌱', name: 'Rotina montada', desc: 'Adicione 5 missões prontas', test: s => s.extra.length >= 5 },
  { id: 'f600', icon: '🎓', name: 'Estudioso', desc: '10 horas de foco', test: s => sum(s.focus, 'min') >= 600 },
  { id: 'debt1', icon: '💳', name: 'Uma a menos', desc: 'Quite uma dívida', test: s => !!s.fin && s.fin.debts.some(x => x.total > 0 && x.paid >= x.total) },
  { id: 'save4', icon: '🐷', name: 'Cofrinho', desc: 'Guarde dinheiro em 4 semanas diferentes', test: s => !!s.fin && new Set(s.fin.saves.map(x => weekStart(x.date))).size >= 4 },
  { id: 'book1', icon: '📕', name: 'Livro fechado', desc: 'Termine de ler um livro de verdade', test: s => (s.booksDone || []).length >= 1 },
  { id: 'win1', icon: '🎾', name: 'Primeira vitória', desc: 'Registre uma vitória no tênis', test: s => (s.tennis || []).some(x => x.res === 'V') },
  { id: 'boss1', icon: '👹', name: 'Caçador de chefões', desc: 'Derrote um chefão da semana', test: s => (s.bossWins || 0) >= 1 },
  { id: 'hard', icon: '💀', name: 'Sem desculpas', desc: 'Ative o Modo Difícil', test: s => s.profile.hardMode },
];

const SHOP = {
  themes: [
    { id: 'esmeralda', name: 'Esmeralda', price: 0, color: '#2fd29b' },
    { id: 'oceano', name: 'Oceano', price: 150, color: '#3ab7ff' },
    { id: 'brasa', name: 'Brasa', price: 150, color: '#ff7a45' },
    { id: 'violeta', name: 'Violeta', price: 200, color: '#a98bff' },
    { id: 'rosa', name: 'Rosa', price: 200, color: '#ff6fae' },
    { id: 'ouro', name: 'Ouro', price: 300, color: '#f4c84a' },
  ],
  frames: [
    { id: 'neon', name: 'Neon', price: 250 },
    { id: 'fogo', name: 'Fogo', price: 300 },
    { id: 'gelo', name: 'Gelo', price: 300 },
  ],
  freezePrice: 60,
  maxFreezes: 5,
};

// Treinos prontos. Cada item: [exercício, séries, repetições ou tempo]. Versão curta = 4 primeiros, 2 séries (~20 min).
const WORKOUT_PLANS = [
  { id: 'casa-a', where: 'casa', name: 'Casa A · Empurrar e pernas', ex: [['Agachamento livre', 3, 15], ['Flexão de braço', 3, 10], ['Afundo alternado', 3, 10], ['Mergulho na cadeira', 3, 10], ['Prancha', 3, '30s'], ['Elevação de quadril', 3, 15]] },
  { id: 'casa-b', where: 'casa', name: 'Casa B · Costas e abdômen', ex: [['Remada com mochila', 3, 12], ['Superman', 3, 12], ['Agachamento sumô', 3, 15], ['Prancha lateral', 3, '20s'], ['Abdominal bicicleta', 3, 20], ['Panturrilha em pé', 3, 20]] },
  { id: 'casa-c', where: 'casa', name: 'Casa C · Condicionamento', ex: [['Polichinelo', 3, '40s'], ['Agachamento com salto', 3, 10], ['Flexão inclinada', 3, 12], ['Escalador', 3, '30s'], ['Burpee', 3, 8], ['Prancha', 3, '40s']] },
  { id: 'acad-a', where: 'academia', name: 'Academia A · Peito, ombro e pernas', ex: [['Supino reto', 3, 10], ['Agachamento', 3, 10], ['Desenvolvimento com halteres', 3, 10], ['Leg press', 3, 12], ['Tríceps na polia', 3, 12], ['Prancha', 3, '40s']] },
  { id: 'acad-b', where: 'academia', name: 'Academia B · Costas e posterior', ex: [['Puxada frontal', 3, 10], ['Levantamento terra romeno', 3, 10], ['Remada baixa', 3, 10], ['Cadeira flexora', 3, 12], ['Rosca direta', 3, 12], ['Abdominal', 3, 15]] },
  { id: 'acad-c', where: 'academia', name: 'Academia C · Completo', ex: [['Agachamento búlgaro', 3, 10], ['Supino inclinado com halteres', 3, 10], ['Remada curvada', 3, 10], ['Elevação lateral', 3, 12], ['Panturrilha', 3, 15], ['Esteira inclinada', 1, '10 min']] },
  { id: 'tenis-a', where: 'tenis', name: 'Tênis A · Pernas e explosão', ex: [['Agachamento', 3, 12], ['Afundo lateral', 3, 10], ['Saltos laterais', 3, '20s'], ['Agachamento com salto', 3, 8], ['Panturrilha unilateral', 3, 15], ['Prancha', 3, '40s']] },
  { id: 'tenis-b', where: 'tenis', name: 'Tênis B · Core e rotação', ex: [['Rotação com peso (lenhador)', 3, 12], ['Prancha lateral', 3, '30s'], ['Dead bug', 3, 10], ['Rotação russa', 3, 16], ['Ponte unilateral', 3, 10], ['Superman', 3, 12]] },
  { id: 'tenis-c', where: 'tenis', name: 'Tênis C · Ombro e prevenção', ex: [['Rotação externa com elástico', 3, 15], ['Remada', 3, 12], ['Y-T-W deitado', 3, 8], ['Flexão de braço', 3, 10], ['Afundo reverso', 3, 10], ['Escalador', 3, '30s']] },
];

// Projeto de renda extra: passos até "lançado" (vendendo bem ou não, terminou).
const PROJECT_STEPS = [
  'Escolher UM projeto e o produto',
  'Definir para quem é e o preço',
  'Criar a primeira versão do produto (com ajuda do Claude)',
  'Criar ou ajustar o perfil no Instagram',
  'Preparar 9 posts iniciais',
  'Definir pagamento e entrega',
  'Mostrar para 10 pessoas e ouvir o feedback',
  'Lançar: publicar a primeira oferta',
  'Primeira venda (ou entender por que não vendeu)',
  'Retrospectiva: o que funcionou e o que faria diferente',
];

// Recompensas reais. Referência: um dia bom rende ~100–150 moedas; um dia perfeito, um pouco mais.
// Lazer do dia a dia é barato; o que custa dinheiro de verdade é caro (você está pagando dívida).
const DEFAULT_REWARDS = [
  { tier: 1, icon: '🎮', name: '1 hora de videogame', price: 50 },
  { tier: 1, icon: '📺', name: 'Episódio de série sem culpa', price: 40 },
  { tier: 1, icon: '🍫', name: 'Um doce ou sobremesa', price: 60 },
  { tier: 2, icon: '🕹️', name: '2 horas de videogame', price: 90 },
  { tier: 2, icon: '🎬', name: 'Maratona: 3 episódios ou um filme', price: 110 },
  { tier: 2, icon: '😴', name: 'Dormir até mais tarde na folga', price: 120 },
  { tier: 2, icon: '🎾', name: 'Jogo de tênis só por diversão, sem treino', price: 100 },
  { tier: 3, icon: '🍔', name: 'Pedir um iFood', price: 280 },
  { tier: 3, icon: '🎮', name: 'Tarde livre de videogame (4 horas)', price: 220 },
  { tier: 3, icon: '🍕', name: 'Sair para comer com amigos', price: 320 },
  { tier: 4, icon: '🛍️', name: 'Comprar algo para mim (até R$ 100)', price: 700 },
  { tier: 4, icon: '🕹️', name: 'Comprar um jogo ou skin', price: 900 },
];
const REWARD_TIERS = { 1: 'Pequenas · todo dia', 2: 'Médias · depois de um dia bom', 3: 'Grandes · custa dinheiro', 4: 'Especiais · para juntar' };

// Deslizes: custam moedas, e cada vez no mesmo dia custa mais. Ficar limpo dá bônus.
const SLIPS = {
  pod: { icon: '💨', name: 'Fumei pod', unit: 'vez', units: 'vezes', clean: 'sem pod', cost: k => 15 * k },
  bebida: { icon: '🍺', name: 'Bebi', unit: 'dose', units: 'doses', clean: 'sem beber', cost: k => k <= 2 ? 10 : 20 * (k - 1) },
};
const CLEAN_MILESTONES = [[1, 10], [3, 30], [7, 70], [14, 150], [30, 300], [60, 600]];

// Atributos do personagem: cada área alimenta um atributo, que tem nível próprio.
const ATTRS = [
  { id: 'forca', name: 'Força', icon: '💪', color: '#ff7a45', areas: ['treino', 'exercicio'] },
  { id: 'tenis', name: 'Tênis', icon: '🎾', color: '#d4e63a', areas: ['tenis'] },
  { id: 'mente', name: 'Mente', icon: '🧠', color: '#b98cff', areas: ['mente', 'sono', 'tela', 'coracao', 'banho'] },
  { id: 'saber', name: 'Conhecimento', icon: '📚', color: '#4f8cff', areas: ['leitura', 'estudo', 'aprender', 'mundo', 'claude'] },
  { id: 'disc', name: 'Disciplina', icon: '🔥', color: '#ff5f5f', areas: ['casa', 'agua', 'social', 'custom'] },
  { id: 'grana', name: 'Finanças', icon: '💰', color: '#e6c34a', areas: ['grana', 'projeto'] },
];
