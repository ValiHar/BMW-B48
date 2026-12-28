import type { AssemblyDefinition } from './types.ts';
export const vehicleAssemblies = {
  transmission: {
    title: 'Doppelkupplungsgetriebe',
    plates: ['28_0080'],
    callout: '01',
    fact: '7HDT400 · 7 Gänge',
    description:
      'Die Doppelkupplung verbindet den Motor über zwei Teilgetriebe mit dem Vorderachsdifferenzial. Der Radsatz und die integrierte E-Maschine zeigen das Funktionsprinzip.',
    target: [-500, 510, 0],
  },
  shiftControl: {
    title: 'Getriebesteuerung',
    plates: ['28_0097'],
    callout: '01',
    fact: 'Aktoren und Leistungselektronik',
    description:
      'Die Steuerung betätigt Kupplungen und Schaltmechanik. Der Wechselrichter versorgt die elektrische Maschine.',
    target: [-1050, -50, 0],
  },
  gearboxWiring: {
    title: 'Getriebekabelbaum und Sensoren',
    plates: ['28_0085', '28_0083', '28_0084', '28_0103'],
    callout: '01–07',
    fact: 'Drehzahl, Temperatur und Öldruck',
    description:
      'Drehzahlgeber erfassen beide Getriebeeingänge. Druck- und Temperatursensoren überwachen das Getriebeöl.',
    target: [-1150, 480, 0],
  },
  transfer: {
    title: 'Winkelgetriebe',
    plates: ['27_0280'],
    callout: '01',
    fact: 'Abtrieb nach hinten',
    description:
      'Ein Kegelradpaar lenkt das Antriebsmoment aus der quer eingebauten Antriebseinheit in die Fahrzeuglängsrichtung um.',
    target: [-350, -20, 0],
  },
  frontDrives: {
    title: 'Gelenkwellen vorn',
    plates: ['31_2290'],
    callout: '01',
    fact: 'Vorderachse',
    description: 'Die beiden Gelenkwellen übertragen das Drehmoment auf die gelenkten Vorderräder.',
    target: [50, -550, 0],
  },
  propShaft: {
    title: 'Gelenkwelle längs',
    plates: ['26_0278'],
    callout: '01',
    fact: 'Allradantrieb',
    description:
      'Die Gelenkwelle verbindet das Winkelgetriebe mit dem Hinterachsgetriebe. Das Mittellager stützt die Welle im Tunnel.',
    target: [710, 300, 0],
  },
  rearAxle: {
    title: 'Hinterachsantrieb',
    plates: ['33_3325'],
    callout: '01',
    fact: 'Hinterachsgetriebe und Abtriebe',
    description:
      'Über die geregelte Kupplung gelangt bei Bedarf Antriebsmoment an das hintere Differenzial und von dort zu den Rädern.',
    target: [1370, -470, 0],
  },
  engineMounts: {
    title: 'Aggregatelager',
    plates: ['22_0440'],
    callout: '01',
    fact: 'Zwei Lager und Pendelstütze',
    description:
      'Die elastischen Lager tragen Motor und Getriebe. Die Pendelstütze begrenzt das Kippen der Antriebseinheit bei Lastwechseln.',
    target: [-520, 80, 0],
  },
  subframe: {
    title: 'Vorderachsträger',
    plates: ['31_2285'],
    callout: '01',
    fact: 'Querlenker und Stabilisator',
    description:
      'Das Joch unter dem Antrieb nimmt die inneren Drehpunkte der Querlenker und das Lenkgetriebe auf.',
    target: [-640, -550, 0],
  },
  struts: {
    title: 'Radführung vorn',
    plates: ['31_2289'],
    callout: '01',
    fact: 'Federbeine und Radträger',
    description:
      'Die Federbeine verbinden die Radträger mit den Domen der Karosserie. Die Federn sind ohne fahrzeugspezifische Zuordnung dargestellt.',
    target: [800, 200, 0],
  },
  steering: {
    title: 'Lenkung',
    plates: ['32_2826'],
    callout: '01',
    fact: 'Lenksäule und Zahnstange',
    description:
      'Die Lenksäule überträgt die Drehbewegung auf das Lenkgetriebe. Die Spurstangen führen die Radträger.',
    target: [800, -630, 0],
  },
  energy: {
    title: '48-V-Speicher',
    plates: ['61_9871'],
    callout: '01–07',
    fact: 'Batterie und DC/DC-Wandler',
    description:
      'Der Speicher liegt hinter der Hinterachse unter dem Gepäckraumboden. Über den Wandler ist das 48-V-System mit dem 12-V-Bordnetz verbunden.',
    target: [535, 720, 0],
  },
  lowVoltage: {
    title: '12-V-Bordnetz',
    plates: ['61_7534'],
    callout: '01',
    fact: 'AGM-Batterie und Stromverteilung',
    description:
      'Die 12-V-Batterie versorgt die Bordelektronik. Der Batteriesensor erfasst den Strom am Minuspol.',
    target: [-565, 700, 0],
  },
  powerCables: {
    title: 'Batterieleitungen',
    plates: ['61_7669'],
    callout: '01–07',
    fact: '12 V und 48 V',
    description:
      'Die Leitungen verbinden die Batterieanschlüsse, den Spannungswandler und die Leistungselektronik. Die Verlegung ist schematisch.',
    target: [0, 0, 0],
  },
  vehicleHarness: {
    title: 'Fahrzeugkabelbaum',
    plates: ['61_7632'],
    callout: '–',
    fact: 'Schematische Leitungswege · ohne Pinbelegung',
    description:
      'Zwei Durchführungen verbinden den Vorderwagen mit dem Innenraum. Hinter der Instrumententafel verzweigt sich der Kabelbaum zum Klimagerät und entlang beider Schweller zum Heck. Die Abschnitte gehören zu einem ausstattungsabhängigen Leitungssatz.',
    target: [0, -1330, 0],
  },
  fuelTank: {
    title: 'Kraftstofftank',
    plates: ['16_1516'],
    callout: '01–12',
    fact: 'Behälter und Einfüllstutzen',
    description:
      'Der Tank liegt vor der Hinterachse. Die Vertiefung in der Mitte lässt Raum für die Längswelle. Die genaue Behälterform hängt von der Ausstattung ab.',
    target: [670, 500, 0],
  },
  delivery: {
    title: 'Kraftstoffförderung',
    plates: ['16_1520'],
    callout: '01–03',
    fact: 'Fördermodul und Entlüftung',
    description:
      'Das Fördermodul entnimmt Benzin aus dem Tank. Ein Aktivkohlefilter bindet Kraftstoffdämpfe.',
    target: [-760, 470, 0],
  },
  fuelRoute: {
    title: 'Kraftstoffleitungen',
    plates: ['16_1518'],
    callout: '01–13',
    fact: 'Vorlauf und Spülluft',
    description:
      'Kraftstoff und Dämpfe gelangen auf getrennten Wegen vom Tank zum Motor. Die Leitungsführung ist angenähert.',
    target: [-910, -250, 0],
  },
  tailpipe: {
    title: 'Abgasanlage',
    plates: ['18_1919'],
    callout: '01–08',
    fact: 'Katalysator und Schalldämpfer',
    description:
      'Die Abgase strömen nach der motornahen Reinigung durch einen weiteren Katalysator zum quer liegenden Endschalldämpfer.',
    target: [655, -435, 0],
  },
  heatFloor: {
    title: 'Wärmeschutz am Boden',
    plates: ['51_Z645'],
    callout: '01, 02, 05, 11, 13, 14',
    fact: 'Tunnel und Hinterwagen',
    description: 'Geprägte Bleche schirmen Karosserie, Tank und Laderaumboden von der Abgaswärme ab.',
    target: [0, -1480, 0],
  },
  engineBay: {
    title: 'Vorderwagen',
    plates: ['41_3870'],
    callout: '01–04',
    fact: 'Dome, Längsträger und Stirnwand',
    description:
      'Die Längsträger stützen den Vorderwagen. Die Federbeindome nehmen die Kräfte aus der Radaufhängung auf.',
    target: [0, 0, 0],
  },
  frontPanel: {
    title: 'Frontmodul',
    plates: ['51_B642'],
    callout: '01–04',
    fact: 'Schlossträger und Stoßfängerträger',
    description:
      'Der obere Querträger verbindet die Scheinwerferaufnahmen. Weiter vorne verbinden Crashboxen den Stoßfängerträger mit den Längsträgern.',
    target: [-1360, -300, 0],
  },
  hood: {
    title: 'Motorhaube',
    plates: ['41_3883'],
    callout: '01–09',
    fact: 'Geöffnete Frontklappe',
    description:
      'Die Aluminiumhaube ist zum Einblick in den Motorraum geöffnet. Zwei Gasfedern stützen die Klappe an den Scharnieren ab.',
    target: [1170, 450, 0],
  },
  refrigerant: {
    title: 'Kältemittelkreislauf',
    plates: ['64_2806', '64_2841'],
    callout: '01',
    fact: 'Kondensator und Leitungen',
    description:
      'Vom Verdichter gelangt das Kältemittel zum Kondensator und über das Expansionsventil zum Verdampfer. Die dickere Saugleitung schließt den Kreislauf zum Verdichter.',
    target: [-680, 400, 0],
  },
  climate: {
    title: 'Klimagerät',
    plates: ['64_2843'],
    callout: '01–06',
    fact: 'Gebläse und Verdampfer',
    description:
      'Das Gebläse fördert Luft durch das Klimagerät hinter der Stirnwand. Stellmotoren verstellen die Klappen im Gehäuse.',
    target: [505, 480, 0],
  },
  heaterCircuit: {
    title: 'Heizungskreislauf',
    plates: ['64_2842', '64_2797'],
    callout: '01–02',
    fact: 'Wärmetauscher und Kühlmittelschläuche',
    description:
      'Das Kühlmittel gibt Motorwärme an den Innenraum ab. Der zweigeteilte Vorlauf und der verzweigte Rücklauf treffen an der Stirnwand auf die beiden Rohre des Wärmetauschers.',
    target: [-1260, 50, 0],
  },
  ventilation: {
    title: 'Einlässe und Ausströmer',
    plates: ['64_2799', '64_2844', '64_2839', '64_2891'],
    callout: '01–07',
    fact: 'Vom Außenlufteinlass bis zur Heckentlüftung',
    description:
      'Das Gebläse saugt Luft über den Innenraumfilter an. Die verstellbaren Ausströmer verteilen sie im Innenraum. Im Heck entweicht Luft über zwei Klappen.',
    target: [1200, 110, 0],
  },
  airDucts: {
    title: 'Luftkanäle',
    plates: ['64_2800'],
    callout: '01–14',
    fact: 'Armaturentafel und Fußraum',
    description: 'Verzweigte Luftkanäle verteilen die aufbereitete Luft an die Ausströmer vorn und im Fond.',
    target: [0, -450, 0],
  },
} satisfies Record<string, AssemblyDefinition>;
export function isVehicle(id: string): id is keyof typeof vehicleAssemblies {
  return Object.hasOwn(vehicleAssemblies, id);
}
