export type TravelPlanningLanguage = 'fr' | 'en';
export type TravelPlanningVariant = 'destination' | 'hotels';
type LocalizedText = Record<TravelPlanningLanguage, string>;
type Note = { title: LocalizedText; text: LocalizedText };
type PlanningNotes = {
  id: string;
  destination: Note;
  hotels?: Note;
  sources: { href: string; label: LocalizedText }[];
  related: { slug: string; label: LocalizedText };
};

const notesByCity: Record<string, PlanningNotes | undefined> = {
  miami: {
    id: 'miami-transport',
    destination: {
      title: { fr: 'Se déplacer depuis son hôtel à Miami', en: 'Getting around from your hotel in Miami' },
      text: {
        fr: 'À South Beach ou Mid-Beach, repérez l’arrêt du trolley gratuit le plus proche de votre hôtel. Le Metromover gratuit dessert Brickell et le centre de Miami. Pour aller à la plage depuis Brickell, prévoyez un trajet distinct qui traverse la baie. Si vous poursuivez vers Orlando, le train Brightline relie Miami à la gare de l’aéroport d’Orlando.',
        en: 'In South Beach or Mid-Beach, find the free trolley stop closest to your hotel. The free Metromover serves Brickell and downtown Miami. Plan a separate trip across the bay for the beach. If Orlando is your next stop, Brightline runs from Miami to the station at Orlando International Airport.',
      },
    },
    hotels: {
      title: { fr: 'Vérifier le coût total de son hôtel à Miami', en: 'Check the total cost of your Miami hotel' },
      text: {
        fr: 'Ouvrez les détails du tarif et comparez le total pour les mêmes dates et le même nombre de voyageurs. Vérifiez les frais d’établissement, les taxes et le stationnement si vous louez une voiture. Pour un hôtel en bord de mer, demandez si les chaises de plage sont comprises. Si vous privilégiez Brickell, ajoutez le coût des trajets vers la plage avant de comparer avec Miami Beach.',
        en: 'Open the rate details and compare the total for the same dates and group size. Check resort fees, taxes and parking if you are hiring a car. At an oceanfront hotel, ask whether beach chairs are included. If you prefer Brickell, factor beach trips into the price before comparing it with Miami Beach.',
      },
    },
    sources: [
      { href: 'https://www.miamibeachfl.gov/city-hall/transportation/trolley/', label: { fr: 'Plan et horaires du trolley', en: 'Trolley routes and schedules' } },
      { href: 'https://www.miamidade.gov/sites/global/transportation/metromover.page', label: { fr: 'Stations et alertes du Metromover', en: 'Metromover stations and service alerts' } },
      { href: 'https://www.gobrightline.com/orlando', label: { fr: 'Gare Brightline à Orlando', en: 'Brightline station in Orlando' } },
    ],
    related: { slug: 'orlando', label: { fr: 'Prolonger le voyage à Orlando', en: 'Continue your trip to Orlando' } },
  },
  orlando: {
    id: 'orlando-transport',
    destination: {
      title: { fr: 'Choisir son quartier selon les parcs à visiter', en: 'Choose your base around the parks you plan to visit' },
      text: {
        fr: 'Placez vos journées Disney et Universal sur le calendrier avant de choisir l’hôtel. Les deux complexes ont leurs propres transports, dont les parcours dépendent de l’établissement et du parc visé. Si vous alternez les deux, vérifiez le trajet depuis votre adresse pour chaque journée. En arrivant à MCO ou à sa gare Brightline, prévoyez aussi le dernier trajet jusqu’à votre hôtel.',
        en: 'Map out your Disney and Universal days before choosing a hotel. Each resort has its own transport network, with routes depending on the hotel and park. If you plan to visit both, check each journey from your hotel address. If you arrive at MCO or its Brightline station, plan the final leg to your hotel too.',
      },
    },
    hotels: {
      title: { fr: 'Comparer les navettes et les frais de séjour', en: 'Compare hotel shuttles and the full cost of your stay' },
      text: {
        fr: 'Demandez le nom exact des parcs desservis, le premier départ et le dernier retour, ainsi que les règles de réservation de la navette. Vérifiez que les horaires couvrent les jours choisis, surtout si vous restez après le spectacle du soir. Si vous louez une voiture, additionnez le stationnement à l’hôtel et dans les parcs pour comparer le coût du séjour.',
        en: 'Ask exactly which parks the shuttle serves, when the first and last trips run, and whether you need a reservation. Check that the timetable covers your travel dates, especially if you plan to stay for an evening show. If hiring a car, add hotel and park parking to the total cost of your stay.',
      },
    },
    sources: [
      { href: 'https://disneyworld.disney.go.com/guest-services/resort-transportation/', label: { fr: 'Transports officiels de Walt Disney World', en: 'Walt Disney World transport' } },
      { href: 'https://www.universalorlando.com/Hotels/Theme-Park-Hotels.aspx', label: { fr: 'Transports depuis les hôtels Universal', en: 'Transport from Universal hotels' } },
      { href: 'https://www.flymco.com/terminal-maps/', label: { fr: 'Plans des terminaux de MCO', en: 'MCO terminal maps' } },
      { href: 'https://www.gobrightline.com/orlando', label: { fr: 'Gare Brightline à Orlando', en: 'Brightline station in Orlando' } },
    ],
    related: { slug: 'miami', label: { fr: 'Préparer la suite du voyage à Miami', en: 'Plan the next leg in Miami' } },
  },
  osaka: {
    id: 'osaka-transport',
    destination: {
      title: { fr: 'Choisir sa gare de référence à Osaka', en: 'Choose which Osaka station to use as your base' },
      text: {
        fr: 'Namba est pratique pour Dōtonbori et le sud de la ville, avec un accès depuis l’aéroport du Kansai par Nankai. Umeda convient aux excursions en train depuis la gare JR Osaka. Pour un départ en Shinkansen, repérez Shin-Osaka, une gare distincte. Choisissez votre quartier à partir du trajet que vous ferez le plus souvent.',
        en: 'Namba is convenient for Dōtonbori and southern Osaka, and has a Nankai rail connection to Kansai Airport. Umeda is a useful base for train trips from JR Osaka Station. If you are catching the Shinkansen, look for Shin-Osaka, a separate station. Choose your neighbourhood around the journey you will make most often.',
      },
    },
    hotels: {
      title: { fr: 'Réserver près de la bonne sortie de gare', en: 'Book near the right station exit' },
      text: {
        fr: 'Avant de réserver, comparez le trajet à pied depuis la sortie de la gare que vous utiliserez réellement. Nankai Namba et les quais du métro n’ont pas les mêmes accès. Avec des bagages, repérez les ascenseurs et vérifiez le dernier train à votre date. Si vous prévoyez un Shinkansen tôt le matin, évaluez le trajet depuis l’hôtel jusqu’à Shin-Osaka.',
        en: 'Before booking, check the walk from the exit you will actually use. Nankai Namba and the subway platforms have different access points. If carrying luggage, check lift locations and the last train for your date. For an early Shinkansen, check the full route from your hotel to Shin-Osaka.',
      },
    },
    sources: [
      { href: 'https://www.kansai-airport.or.jp/en/access/from-airport/train', label: { fr: 'Trains depuis l’aéroport du Kansai', en: 'Rail from Kansai Airport' } },
      { href: 'https://osaka-info.jp/en/spot/tourist-information-namba/', label: { fr: 'Accès aux gares de Namba', en: 'Namba station access' } },
      { href: 'https://www.westjr.co.jp/travel-information/en/plan-your-trip/routes-schedule/', label: { fr: 'Plans et horaires JR West', en: 'JR West maps and timetables' } },
    ],
    related: { slug: 'kyoto', label: { fr: 'Prolonger le séjour à Kyoto', en: 'Extend your stay in Kyoto' } },
  },
  kyoto: {
    id: 'kyoto-osaka-rail',
    destination: {
      title: { fr: 'Associer Kyoto et Osaka dans le même séjour', en: 'Plan Kyoto and Osaka in one trip' },
      text: {
        fr: 'La ligne JR Kyoto relie la gare de Kyoto à Osaka et à Shin-Osaka. Pour une excursion, partez du quartier que vous souhaitez visiter à Osaka, puis vérifiez la correspondance jusqu’à votre arrêt. Si vous comptez dîner à Dōtonbori ou quitter le Kansai tôt le lendemain, comparez le dernier train de retour avec une nuit à Osaka.',
        en: 'The JR Kyoto Line connects Kyoto Station with Osaka and Shin-Osaka. For a day trip, start with the Osaka neighbourhood you want to visit, then check the onward connection. If you plan to dine in Dōtonbori or leave Kansai early the next morning, compare the last train back with spending a night in Osaka.',
      },
    },
    sources: [{ href: 'https://www.westjr.co.jp/travel-information/en/plan-your-trip/routes-schedule/', label: { fr: 'Plans et horaires JR West', en: 'JR West maps and timetables' } }],
    related: { slug: 'osaka', label: { fr: 'Choisir son quartier à Osaka', en: 'Choose where to stay in Osaka' } },
  },
};

export const travelPlanningNotesUpdatedOn = '2026-12-11';

export function travelPlanningNotesFor(slug: string, variant: TravelPlanningVariant) {
  const notes = notesByCity[slug];
  const note = variant === 'destination' ? notes?.destination : notes?.hotels;
  if (!notes || !note) return undefined;
  return { ...note, id: notes.id, sources: notes.sources, related: notes.related };
}
