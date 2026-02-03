import { RawEvent, Journey } from "./types/journey";
import { normalizeChannel } from "./utils/channel-normalizer";

export function buildJourneys(events: RawEvent[]): Journey[] {
  const journeysMap = new Map<string, RawEvent[]>();

  // 1️⃣ Agrupa eventos por session_id (jornada)
  for (const event of events) {
    if (!event.session_id) continue;

    if (!journeysMap.has(event.session_id)) {
      journeysMap.set(event.session_id, []);
    }

    journeysMap.get(event.session_id)!.push(event);
  }

  const journeys: Journey[] = [];

  // 2️⃣ Processa cada jornada
  for (const [session_id, journeyEvents] of journeysMap.entries()) {
    // Ordena eventos por created_at
    const ordered = journeyEvents
      .filter((e) => e.created_at) // garante que tem data
      .sort((a, b) => {
        return (
          new Date(a.created_at!).getTime() - new Date(b.created_at!).getTime()
        );
      });

    if (ordered.length === 0) continue;

    // Se só tiver 1 ou 2 eventos, não tem "meio" para deduplicar
    if (ordered.length <= 2) {
      // Normaliza os canais dos eventos
      const normalizedEvents = ordered.map(event => ({
        ...event,
        channel: normalizeChannel(event.channel || '')
      }));
      journeys.push({ session_id, events: normalizedEvents });
      continue;
    }

    const first = ordered[0];
    const last = ordered[ordered.length - 1];
    const middle = ordered.slice(1, -1);

    // 3️⃣ Remove canais duplicados no meio da jornada
    const seenChannels = new Set<string>();
    const filteredMiddle: RawEvent[] = [];

    for (const event of middle) {
      const channel = normalizeChannel(event.channel || '');

      // ignora eventos sem canal
      if (!channel) continue;

      if (!seenChannels.has(channel)) {
        seenChannels.add(channel);
        // Atualiza o canal normalizado no evento
        const normalizedEvent = { ...event, channel };
        filteredMiddle.push(normalizedEvent);
      }
    }

    // 4️⃣ Monta a jornada final respeitando as regras
    if (!first || !last) continue;

    // Normaliza os canais do primeiro e último evento
    const normalizedFirst = { ...first, channel: normalizeChannel(first.channel || '') };
    const normalizedLast = { ...last, channel: normalizeChannel(last.channel || '') };

    journeys.push({
      session_id,
      events: [normalizedFirst, ...filteredMiddle, normalizedLast],
    });
  }

  return journeys;
}
