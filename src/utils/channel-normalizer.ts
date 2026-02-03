/**
 * Normaliza nomes de canais agrupando aqueles com nomes similares
 * Exemplo: facebook, facebookads, facebook-SiteLink-2 -> facebook
 */
export function normalizeChannel(channel: string): string {
  if (!channel) return channel;

  const channelLower = channel.toLowerCase();

  // Mapeamento de canais principais
  const channelMappings: Record<string, string> = {
    // Facebook e variações
    facebook: 'facebook',
    facebookads: 'facebook',
    
    // Instagram e variações
    instagram: 'instagram',
    ig: 'instagram',
    igshopping: 'instagram',
    
    // Google e variações
    google: 'google',
    google_organic: 'google',
    
    // Manychat e variações
    manychat: 'manychat',
    manychatana: 'manychat',
    
    // Outros canais específicos
    mailbiz: 'email',
    stories: 'stories',
    organic: 'organic',
  };

  // Verifica mapeamentos diretos primeiro
  if (channelMappings[channelLower]) {
    return channelMappings[channelLower];
  }

  // Verifica se contém palavras-chave principais
  const keywordMappings = [
    { keywords: ['facebook'], normalized: 'facebook' },
    { keywords: ['instagram', 'insta'], normalized: 'instagram' },
    { keywords: ['google'], normalized: 'google' },
    { keywords: ['manychat'], normalized: 'manychat' },
    { keywords: ['email', 'mail'], normalized: 'email' },
    { keywords: ['whatsapp', 'wpp'], normalized: 'whatsapp' },
    { keywords: ['youtube'], normalized: 'youtube' },
    { keywords: ['tiktok'], normalized: 'tiktok' },
    { keywords: ['linkedin'], normalized: 'linkedin' },
    { keywords: ['twitter'], normalized: 'twitter' },
  ];

  // Procura por palavras-chave no nome do canal
  for (const mapping of keywordMappings) {
    for (const keyword of mapping.keywords) {
      if (channelLower.includes(keyword)) {
        return mapping.normalized;
      }
    }
  }

  // Se não encontrou nenhum mapeamento, retorna o canal original em lowercase
  return channelLower;
}

/**
 * Normaliza uma lista de canais
 */
export function normalizeChannels(channels: string[]): string[] {
  return channels.map(normalizeChannel);
}