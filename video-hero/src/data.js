// Valores simulados do filme (todos ilustrativos). Use SEMPRE estes; nunca invente números na cena.
// Conferência: 1.000 × 1,14² = 1.299,60 (retorno projetado de 14,0% a.a. por 24 meses).
export const DATA = {
  investidora: 'Marina Rocha',
  primeiroNome: 'Marina',
  iniciais: 'MR',
  credito: 'Precatório federal alimentar',
  tipo: 'FEDERAL · ALIMENTAR',
  devedor: 'União Federal',
  quemDeve: 'Quem deve: União Federal',
  exemplo: 'União Federal · exemplo ilustrativo',
  taxa: '14,0%',
  taxaNum: 14,
  prazo: '24',
  prazoNum: 24,
  aporte: 1000,
  aporteTxt: 'R$ 1.000',
  aporteTxt2: 'R$ 1.000,00',
  projetado: 1299.6,
  projetadoTxt: 'R$ 1.299,60',
  posterSlug: 'uniao-federal',
};

// Ponto de descanso da faísca (o "ponto final" depois de "decide" em s9).
// s1 começa exatamente desse ponto para o loop não ter corte. Medido no layout de s9; ajuste aqui se o layout mudar.
export const SPARK_REST = {x: 1515, y: 676};

// Recorte das torres do pôster da União Federal (título fora do quadro).
export const TOWERS = {objectPosition: '50% 62%'};
