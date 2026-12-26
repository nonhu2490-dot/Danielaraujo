import { Property, ClientProfile, SmartMatchResult } from '../types';

/**
 * Intelligent Client-Centric Matching Engine — Dan Araújo | Consultor Imobiliário
 * Tailored for Fortaleza - CE high-end real estate: Meireles, Beira-Mar, Aldeota,
 * Luciano Cavalcante, Cocó, Eusébio, sea-view apartments, studios, and gated houses.
 */
export function calculateSmartMatches(
  properties: Property[],
  profile: ClientProfile
): {
  results: SmartMatchResult[];
  personalizedSummary: string;
} {
  const published = properties.filter((p) => p.published);
  if (published.length === 0) {
    return {
      results: [],
      personalizedSummary: 'Nenhum imóvel disponível no momento.',
    };
  }

  const query = (profile.freeTextQuery || '').toLowerCase().trim();
  const normalizedQuery = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const wantsSeaView =
    normalizedQuery.includes('mar') ||
    normalizedQuery.includes('beira') ||
    normalizedQuery.includes('orla') ||
    normalizedQuery.includes('praia') ||
    normalizedQuery.includes('meireles') ||
    normalizedQuery.includes('iracema');

  const wantsStudioOrInvest =
    normalizedQuery.includes('studio') ||
    normalizedQuery.includes('lamborghini') ||
    normalizedQuery.includes('invest') ||
    normalizedQuery.includes('renda') ||
    normalizedQuery.includes('rentab') ||
    profile.lifeStage === 'investidor';

  const wantsHouseOrCondo =
    normalizedQuery.includes('casa') ||
    normalizedQuery.includes('condominio') ||
    normalizedQuery.includes('eusebio') ||
    normalizedQuery.includes('jardim') ||
    normalizedQuery.includes('quintal') ||
    normalizedQuery.includes('piscina');

  const wantsLaunch =
    normalizedQuery.includes('lancamento') ||
    normalizedQuery.includes('planta') ||
    normalizedQuery.includes('breve') ||
    normalizedQuery.includes('piazza');

  const isFamily =
    profile.lifeStage === 'familia' ||
    profile.peopleCount === 'familia' ||
    profile.peopleCount === '5+' ||
    normalizedQuery.includes('familia') ||
    normalizedQuery.includes('filho') ||
    normalizedQuery.includes('suite') ||
    normalizedQuery.includes('suites');

  const isCoupleOrSolo =
    profile.peopleCount === '1-2' ||
    profile.lifeStage === 'casal' ||
    profile.lifeStage === 'jovem_profissional' ||
    normalizedQuery.includes('casal') ||
    normalizedQuery.includes('sozinho');

  const scoredList = published.map((p) => {
    let score = 70;
    const reasons: string[] = [];
    const highlights: string[] = [];

    const searchableText = `${p.title} ${p.description} ${p.propertyType} ${p.features.join(' ')} ${p.neighborhood} ${p.city} ${p.address || ''}`.toLowerCase();
    const normalizedSearchable = searchableText.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (normalizedQuery) {
      const words = normalizedQuery.split(/\s+/).filter((w) => w.length > 2);
      let matchCount = 0;
      for (const word of words) {
        if (normalizedSearchable.includes(word)) {
          matchCount++;
          score += 6;
        }
      }
      if (matchCount > 0) {
        reasons.push('alinhado diretamente ao que você descreveu na busca');
      }
    }

    if (wantsSeaView && (normalizedSearchable.includes('mar') || normalizedSearchable.includes('meireles') || normalizedSearchable.includes('beira-mar') || normalizedSearchable.includes('praia'))) {
      score += 22;
      highlights.push('Localização privilegiada perto ou frente mar em Fortaleza');
      reasons.push('próximo à orla de Fortaleza e com forte liquidez');
    }

    if (wantsStudioOrInvest && (normalizedSearchable.includes('studio') || normalizedSearchable.includes('invest') || normalizedSearchable.includes('lamborghini') || p.negotiationType === 'lancamento')) {
      score += 20;
      highlights.push('Alto potencial de valorização e liquidez para investidores');
      reasons.push('excelente opção de investimento e rentabilidade');
    }

    if (wantsHouseOrCondo && (p.propertyType === 'casa' || normalizedSearchable.includes('condominio') || normalizedSearchable.includes('eusebio'))) {
      score += 24;
      highlights.push('Conforto, privacidade e segurança 24h em condomínio');
      reasons.push('perfil de casa exclusiva com área de lazer');
    }

    if (wantsLaunch && p.negotiationType === 'lancamento') {
      score += 18;
      highlights.push('Condições especiais de lançamento em Fortaleza');
    }

    if (isFamily && (p.bedrooms >= 3 || p.suites >= 3 || p.propertyType === 'casa')) {
      score += 18;
      highlights.push(`Espaço amplo com ${p.suites || p.bedrooms} suítes/quartos`);
      reasons.push('metragem generosa ideal para família');
    }

    if (isCoupleOrSolo && p.area <= 140) {
      score += 14;
      highlights.push('Planta prática e bem localizada em Fortaleza');
    }

    if (profile.maxBudget && profile.maxBudget > 0) {
      if (p.price <= profile.maxBudget) score += 10;
      else if (p.price <= profile.maxBudget * 1.15) score += 3;
      else score -= 14;
    }

    if (profile.preferredRegion && profile.preferredRegion.trim()) {
      const reg = profile.preferredRegion.toLowerCase().trim();
      if (p.neighborhood.toLowerCase().includes(reg) || p.city.toLowerCase().includes(reg)) {
        score += 20;
        highlights.push(`Localizado em ${p.neighborhood}, ${p.city}`);
      }
    }

    if (profile.negotiationType && profile.negotiationType !== 'todos') {
      if (p.negotiationType === profile.negotiationType) score += 10;
      else score -= 18;
    }

    const finalScore = Math.min(99, Math.max(58, Math.round(score)));

    let matchReason = '';
    if (reasons.length > 0) {
      matchReason = reasons.slice(0, 2).join(' e ') + '.';
    } else if (p.neighborhood.toLowerCase().includes('beira-mar') || p.neighborhood.toLowerCase().includes('meireles')) {
      matchReason = `Alto padrão em ${p.neighborhood}, Fortaleza — uma das regiões mais desejadas da cidade.`;
    } else if (p.propertyType === 'casa') {
      matchReason = `Residência exclusiva de ${p.area.toLocaleString('pt-BR')} m² em ${p.neighborhood}, com avaliação técnica de Dan Araújo.`;
    } else if (p.negotiationType === 'lancamento') {
      matchReason = `Oportunidade de lançamento em ${p.neighborhood}, ${p.city}, com financiamento bancário facilitado.`;
    } else {
      matchReason = `Imóvel selecionado em ${p.neighborhood}, ${p.city}, com consultoria direta de Dan Araújo (CRECI-CE 28075).`;
    }

    let badgeLabel = 'Compatível';
    if (finalScore >= 94) badgeLabel = `${finalScore}% Alta aderência`;
    else if (finalScore >= 85) badgeLabel = `${finalScore}% Recomendado`;
    else badgeLabel = `${finalScore}% Aderente`;

    return {
      property: p,
      score: finalScore,
      matchReason,
      badgeLabel,
      keyHighlights: highlights.slice(0, 3),
    };
  });

  scoredList.sort((a, b) => b.score - a.score);

  let summary = 'Imóveis exclusivos selecionados por Dan Araújo em Fortaleza e região.';
  if (wantsSeaView) {
    summary = 'Priorizamos apartamentos e lançamentos vista mar no Meireles e Beira-Mar em Fortaleza.';
  } else if (wantsStudioOrInvest) {
    summary = 'Destacamos studios de grife e oportunidades com alto potencial de valorização e renda.';
  } else if (wantsHouseOrCondo) {
    summary = 'Selecionamos casas exclusivas e opções amplas com segurança em condomínio fechado.';
  } else if (wantsLaunch) {
    summary = 'Oportunidades de lançamento e breve lançamento com condições especiais em Fortaleza.';
  } else if (isFamily) {
    summary = 'Imóveis amplos com suítes, lazer completo e ótima localização para sua família.';
  } else if (query) {
    summary = `Resultados ordenados por afinidade para "${profile.freeTextQuery}".`;
  }

  return {
    results: scoredList,
    personalizedSummary: summary,
  };
}

export async function fetchAiSmartMatch(
  query: string,
  profile: ClientProfile,
  properties: Property[]
): Promise<{
  personalizedSummary: string;
  scoredPropertyIds: { id: string; score: number; customReason: string }[];
} | null> {
  try {
    const res = await fetch('/api/smart-match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, profile, properties }),
    });

    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn('AI smart-match endpoint unreachable, using client heuristic engine:', err);
    return null;
  }
}
