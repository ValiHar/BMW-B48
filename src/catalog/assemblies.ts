import { vehicleAssemblies } from './vehicleAssemblies.ts';
import type { AssemblyDefinition } from './types.ts';

// target uses screen-right, screen-up and depth in the home view, in mm.
export const assemblies = {
  shroud: {
    title: 'Motorabdeckung',
    target: [0, 1378, 0],
    description:
      'Die obere Akustikabdeckung ist abnehmbar. Durch ihre Aussparung bleibt der Öleinfülldeckel zugänglich.',
    fact: '4 Gummipuffer und 4 Kugelzapfen',
    plates: ['11_9080'],
    callout: '10–12',
  },
  ignition: {
    title: 'Zündanlage',
    target: [-545, 1245, -120],
    description:
      'Über jeder Zündkerze sitzt eine aktive Zündspule mit integrierter Elektronik. Der Funke entzündet das Gemisch im Brennraum.',
    fact: '4 Zündspulen und 4 Zündkerzen',
    plates: ['12_2911'],
    callout: '01, 02',
  },
  cover: {
    title: 'Ventildeckel',
    target: [0, 1181, 0],
    description:
      'Die Zylinderkopfhaube schließt den Ventiltrieb nach oben ab. Die Öffnungen nehmen die Zündspulen auf. Öleinfüllstutzen und Entlüftung sitzen an der Haube.',
    fact: 'Mit Dichtung und Öleinfülldeckel',
    plates: ['11_9080', '11_9049'],
    callout: '01, 02, 04, 05, 09, 13, 17, 18, 22',
  },
  valvetronic: {
    title: 'Valvetronic',
    target: [486, 1250, -100],
    description:
      'Ein Elektromotor dreht über einen Schneckentrieb die Exzenterwelle. Die Zwischenhebel verändern damit den Hub der Einlassventile.',
    fact: 'Variabler Einlassventilhub',
    plates: ['11_9085'],
    callout: '01–08',
  },
  cams: {
    title: 'Nockenwellen',
    target: [0, 1007, 0],
    description:
      'Je eine Welle betätigt über Hebel die Einlass- bzw. Auslassventile. Die Nockenwellen drehen sich mit halber Kurbelwellendrehzahl.',
    fact: 'Zwei obenliegende Nockenwellen',
    plates: ['11_9086', '11_9087'],
    callout: '01',
  },
  valves: {
    title: 'Federn und Schlepphebel',
    target: [0, 843, 0],
    description:
      'Die Rollenschlepphebel übertragen die Bewegung auf die Ventilschäfte. Nach jedem Hub schließen die Federn die Ventile.',
    fact: '16 Federn und 16 Rollenschlepphebel',
    plates: ['11_9086', '11_9087'],
    callout: '03–08',
  },
  inlet: {
    title: 'Einlassventile',
    target: [0, 448, 65],
    description:
      'Zwei Einlassventile pro Zylinder geben den Weg für die Frischluft frei. Die Valvetronic steuert ihren Hub.',
    fact: '8 Ventile · Teller 30,1 mm · Schaft 4,97 mm',
    plates: ['11_9086'],
    callout: '02',
  },
  exhaust: {
    title: 'Auslassventile',
    target: [0, 471, -72],
    description:
      'Die Auslassventile öffnen den Weg zu den Abgaskanälen im Zylinderkopf. Der Ventilteller ist in dieser Ansicht angenähert.',
    fact: '8 Auslassventile',
    plates: ['11_9087'],
    callout: '02',
  },
  harness: {
    title: 'Motorkabelbaum',
    target: [1105, -765, 1231],
    description:
      'Sechs farblich unterschiedene Stränge führen zu Sensoren, Zündung, Valvetronic, Einspritzung und Getriebe. Die Farben folgen der Zeichnung. Leitungswege und Stecker sind rekonstruiert.',
    fact: '6 Kabelstränge · Kabelkanal · DME · Plus und Masse',
    plates: ['12_2916', '12_2915', '12_2902', '12_3493', '12_3513', '12_2912', '12_2900'],
    callout: '01–09',
  },
  starter: {
    title: 'Anlasser',
    target: [814, -391, 66],
    description:
      'Der Anlasser hat ein Ritzel, das in den Zahnkranz des Schwungrads eingreifen kann. Seine genaue Einbaulage ist angenähert. Der 48-Volt-Elektromotor im Getriebe ist ein separates Aggregat.',
    fact: 'Anlasser mit Ritzel',
    plates: ['12_2897'],
    callout: '01–03',
  },
  hotpipe: {
    title: 'Druckrohr zum Kühler',
    target: [-512, -744, 485],
    description:
      'Diese Leitung transportiert die verdichtete Luft vom Verdichter zum Ladeluftkühler. Die Biegungen sind an den verkürzten Abstand zum Kühler angepasst.',
    fact: 'Warme Seite des Ladeluftsystems',
    plates: ['13_2529'],
    callout: '04–07',
  },
  coldpipe: {
    title: 'Druckrohr zur Drosselklappe',
    target: [503, -718, 754],
    description:
      'Diese Leitung führt die abgekühlte Luft vom Ladeluftkühler zur Drosselklappe. Der räumliche Verlauf ist angenähert.',
    fact: 'Kalte Seite des Ladeluftsystems',
    plates: ['13_2529', '13_2526'],
    callout: '08, 09',
  },
  headbolts: {
    title: 'Zylinderkopfschrauben',
    target: [478, 114, 351],
    description:
      'Die zehn langen Schrauben mit Unterlegscheiben verspannen den Zylinderkopf über die Kopfdichtung mit dem Motorblock. Die Gewinde sind vereinfacht dargestellt.',
    fact: '10 Schrauben M11 × 188 mm',
    plates: ['11_9081'],
    callout: '03, 04',
  },
  head: {
    title: 'Zylinderkopf',
    target: [0, 656, 0],
    description:
      'Der Kopf schließt die vier Brennräume ab und trägt den Ventiltrieb. Auf der Abgasseite laufen die Kanäle im Kopf zu zwei Auslässen für den Turbolader zusammen. Die Innenkonturen sind angenähert.',
    fact: 'Aluminium-Zylinderkopf',
    plates: ['11_9081', '11_9091'],
    callout: '01',
  },
  gasket: {
    title: 'Kopfdichtung',
    target: [0, 310, 0],
    description:
      'Die Dichtung trennt Brennräume und Öl- und Kühlmittelkanäle. Das Modell zeigt die 0,80-mm-Ausführung. Der Teilekatalog führt auch eine dickere Variante.',
    fact: 'Dichtungsstärke im Modell 0,80 mm',
    plates: ['11_9081'],
    callout: '02',
  },
  block: {
    title: 'Motorblock',
    target: [0, 0, 0],
    description:
      'Vier Zylinder liegen in einer Reihe. In ihren Laufbahnen bewegen sich die Kolben. Darunter sitzen die Lager der Kurbelwelle. Am Block sitzen unter anderem zwei Klopfsensoren und der Öldrucksensor.',
    fact: '1.998 cm³ · 82 mm Bohrung',
    plates: ['11_9500', '11_9078', '11_9077'],
    callout: '01',
  },
  pistons: {
    title: 'Kolben und Pleuel',
    target: [-514, 129, 60],
    description:
      'Die Pleuel übertragen die Kolbenkraft auf die Kurbelwelle. Die äußeren Kolben bewegen sich gemeinsam, ebenso die beiden inneren. Bei 0° steht das äußere Paar am oberen und das innere am unteren Totpunkt.',
    fact: '148,2 mm Pleuellänge · 94,6 mm Hub',
    plates: ['11_9055'],
    callout: '01–04',
  },
  caps: {
    title: 'Pleueldeckel',
    target: [-519, -118, 90],
    description:
      'Die abnehmbaren unteren Hälften der großen Pleuelaugen umschließen zusammen mit den Pleueln die Hubzapfen.',
    fact: '4 Deckel mit Lagerschalen',
    plates: ['11_9055'],
    callout: '04–07',
  },
  crank: {
    title: 'Kurbelwelle',
    target: [0, -210, 0],
    description:
      'Die Kurbelwelle wandelt die Bewegung der vier Kolben in Drehbewegung um. Der Hub entspricht dem doppelten Abstand zwischen Kurbelwellenachse und Hubzapfenmitte.',
    fact: '47,3 mm Kurbelradius',
    plates: ['11_9083', '11_9055'],
    callout: '01',
  },
  mains: {
    title: 'Hauptlagerdeckel',
    target: [0, -392, 0],
    description:
      'Die Lagerdeckel schließen die Hauptlager der Kurbelwelle nach unten ab. Die Lagerschalen laufen auf den Hauptlagerzapfen.',
    fact: '5 Lagerstellen',
    plates: ['11_9083', '11_9500'],
    callout: '03–06, 09',
  },
  balance: {
    title: 'Ausgleichswellen',
    target: [516, -151, 162],
    description:
      'Zwei gegenläufige Wellen mindern freie Massenkräfte zweiter Ordnung. Sie laufen mit doppelter Kurbelwellendrehzahl. Die Zahnprofile sind schematisch.',
    fact: 'Zwei Wellen mit Zahnradantrieb',
    plates: ['11_9084'],
    callout: '01–06',
  },
  flywheel: {
    title: 'Zweimassenschwungrad',
    target: [835, 135, 323],
    description:
      'Das getriebeseitige Schwungrad dämpft Drehschwingungen zwischen Motor und Getriebe. Die innere Federmechanik ist vereinfacht.',
    fact: '8 Schrauben M12 × 1,5 × 26 · Passstift 8 × 14 mm',
    plates: ['11_9053'],
    callout: '01–03',
  },
  chain: {
    title: 'Steuerkette',
    target: [394, 504, 120],
    description:
      'Die Kette verbindet Kurbelwelle und Nockenwellenversteller. Gleitschienen führen die Kette. Der Spanner drückt die Spannschiene gegen das Leertrum.',
    fact: 'Kette, Schienen und Spanner',
    plates: ['11_9063'],
    callout: '01–04, 10–13',
  },
  vanos: {
    title: 'Doppel-VANOS',
    target: [861, 995, 172],
    description:
      'Je ein hydraulischer Versteller verdreht die Einlass- oder Auslassnockenwelle relativ zu ihrem Kettenrad. So ändern sich die Öffnungs- und Schließzeiten.',
    fact: 'Zwei Nockenwellenversteller',
    plates: ['11_9063'],
    callout: '05–07',
  },
  solenoids: {
    title: 'VANOS-Aktuatoren',
    target: [852, 1225, 238],
    description:
      'Die beiden außen liegenden Aktuatoren betätigen die Zentralventile. Diese steuern den Ölstrom in den Nockenwellenverstellern.',
    fact: 'Ansteuerung der beiden Zentralventile',
    plates: ['11_9063'],
    callout: '08, 09, 14',
  },
  timingcase: {
    title: 'Steuergehäuse',
    target: [769, 560, 201],
    description:
      'Der gerippte untere Gehäusedeckel umschließt den hinteren Kurbelwellendichtring. Für die Übersicht fasst das Modell ihn mit der oberen Kettenabdeckung zusammen.',
    fact: 'Dichtring 90 × 104 × 9 mm',
    plates: ['11_9047', '11_9063'],
    callout: '01–10',
  },
  airbox: {
    title: 'Luftfilterkasten',
    target: [-1010, 1035, -406],
    description:
      'Die Ansaugluft durchströmt den Filtereinsatz und gelangt über das Reinluftrohr zum Verdichter. Von vorn gesehen sitzt der Luftfilterkasten rechts neben der Motorabdeckung über dem Getriebe. Der breite Ansaugkanal reicht bis zum vorderen Querträger.',
    fact: 'Luftfilter, Resonator und Luftführung',
    plates: ['13_2530', '13_2529'],
    callout: '01–08',
  },
  turbo: {
    title: 'Turbolader',
    target: [456, 958, -446],
    description:
      'Abgas treibt die Turbine an. Über eine gemeinsame Welle dreht sie den Verdichter. Die beiden Auslassöffnungen des Zylinderkopfs münden in den Turbineneinlass. Öl und Kühlmittel werden über separate Leitungen zugeführt.',
    fact: 'Zwei Abgaskanäle · Öl- und Kühlmittelleitungen',
    plates: ['11_9091', '11_9088'],
    callout: '01–17',
  },
  aftertreatment: {
    title: 'Abgasnachbehandlung',
    target: [965, 845, -502],
    description:
      'Der motornahe Partikelfilter sitzt hinter der Turbine. Zwei Lambdasonden und ein Differenzdrucksensor mit zwei Druckleitungen überwachen die Abgase und den Filter.',
    fact: 'Ottopartikelfilter · 2 Lambdasonden · Druckmessung',
    plates: ['18_1953', '18_1484', '18_1952', '11_9090'],
    callout: '01–13',
  },
  intercooler: {
    title: 'Ladeluftkühler',
    target: [0, -766, 789],
    description:
      'Der vor dem Motor sitzende Kühler gibt Wärme der verdichteten Luft an den Fahrtwind ab. Die Leitungen führen vom Verdichter zum Kühler und zurück zur Drosselklappe. Der Abstand zur Fahrzeugfront ist verkürzt.',
    fact: 'Ladeluftkühler und Druckleitungen',
    plates: ['17_1816', '13_2529'],
    callout: '02, 04, 09',
  },
  intake: {
    title: 'Ansauganlage',
    target: [-532, 492, 400],
    description:
      'Die gekühlte Ladeluft strömt über die Drosselklappe in den Sammler. Vier Ansaugkanäle führen sie zu den Einlassventilen.',
    fact: 'Saugrohr und Drosselklappe',
    plates: ['11_9089', '13_2526', '13_2527'],
    callout: '01',
  },
  high: {
    title: 'Direkteinspritzung',
    target: [-513, 985, 295],
    description:
      'Die mechanische Hochdruckpumpe versorgt das Verteilerrohr. Von dort spritzen vier Injektoren Benzin direkt in die Brennräume.',
    fact: 'Hochdruckpumpe, Rail und 4 Injektoren',
    plates: ['13_2532', '13_2528', '12_2916'],
    callout: '01, 02, 06',
  },
  low: {
    title: 'Saugrohreinspritzung',
    target: [-499, 762, 428],
    description:
      'Ein zweites Verteilerrohr versorgt die vier Einspritzventile im Ansaugtrakt. Sie geben den Kraftstoff vor den Einlassventilen ab.',
    fact: 'Niederdruck-Rail und 4 Injektoren',
    plates: ['13_2533', '12_2916'],
    callout: '01, 03',
  },
  pan: {
    title: 'Ölwanne',
    target: [0, -565, 0],
    description:
      'Die Wanne sammelt das zurücklaufende Öl. Der Sensor sitzt im flacheren Abschnitt, der Saugkorb der Pumpe in der tiefen Mulde.',
    fact: 'Ölvorrat und Füllstandsmessung',
    plates: ['11_9079', '12_2894'],
    callout: '01–07, 09–16',
  },
  oilpump: {
    title: 'Ölpumpe',
    target: [463, -466, 386],
    description:
      'Eine eigene Kette treibt die Ölpumpe an. Sie saugt Öl aus der Wanne an und fördert es in den Schmierkreislauf.',
    fact: 'Mit Antrieb und Ansaugung',
    plates: ['11_9064'],
    callout: '01–06',
  },
  filter: {
    title: 'Ölfiltergehäuse',
    target: [-863, 287, 535],
    description:
      'Das Gehäuse nimmt den Filtereinsatz auf. Der Plattenwärmetauscher überträgt Wärme zwischen Motoröl und Kühlmittel.',
    fact: 'Mit Öl-Kühlmittel-Wärmetauscher',
    plates: ['11_9065'],
    callout: '01, 07, 08',
  },
  cartridge: {
    title: 'Ölfiltereinsatz',
    target: [-859, 59, 539],
    description:
      'Das Öl strömt durch ein gefaltetes Filtermedium. Der untere Schraubdeckel verschließt das Filtergehäuse.',
    fact: 'Filterelement und Verschlussdeckel',
    plates: ['11_9065'],
    callout: '02–06',
  },
  belt: {
    title: 'Riementrieb',
    target: [-783, -373, -447],
    description:
      'Die Riemenscheibe mit Schwingungsdämpfer sitzt am freien Ende der Kurbelwelle. Ein mechanischer Spanner hält den Keilrippenriemen unter Spannung. Der dargestellte Verlauf ist rekonstruiert.',
    fact: '6PK 1145 · sechs Rippen',
    plates: ['11_9082'],
    callout: '01–07',
  },
  water: {
    title: 'Kühlmittelpumpe',
    target: [-911, 638, -184],
    description:
      'Der Nebenaggregateriemen treibt die Pumpe an. Sie hält das Kühlmittel in Bewegung. Das Pumpengehäuse sitzt an einem Träger auf der Riemenseite.',
    fact: 'Mechanischer Antrieb',
    plates: ['11_9066'],
    callout: '01–11',
  },
  thermostat: {
    title: 'Wärmemanagement',
    target: [-514, -499, 184],
    description:
      'Das Wärmemanagement verteilt das Kühlmittel je nach Temperatur auf die beteiligten Kreisläufe. Die Schlauchwege sind verkürzt.',
    fact: 'Kühlmittelmodul · Zusatzpumpe · Absperrventil',
    plates: ['11_9067', '17_1821', '17_1823'],
    callout: '01–04',
  },
  ac: {
    title: 'Klimakompressor',
    target: [-505, -313, 114],
    description:
      'Der riemengetriebene Kompressor verdichtet das Kältemittel der Klimaanlage. Dargestellt sind das Gehäuse, die Riemenscheibe und die Anschlüsse.',
    fact: 'Nebenaggregat am Riementrieb',
    plates: ['64_2805'],
    callout: '01, 02',
  },
  radiator: {
    title: 'Kühlmodul und Lüfter',
    target: [-545, 398, 200],
    description:
      'Die Lüfterzarge sitzt auf der Motorseite des Kühlers. Luftführungen, Schaumdichtungen und elastische Lager sind getrennt anwählbar. Der Ladeluftkühler gehört zur Ansaugluft.',
    fact: 'Kühlmittelkühler · Lüfter mit Zarge',
    plates: ['17_1816', '17_1817'],
    callout: '01, 03, 05–08, 10–14',
  },
  reservoir: {
    title: 'Behälter und Zusatzkühler',
    target: [545, 398, -100],
    description:
      'Zwei Ausgleichsbehälter, seitliche Wärmetauscher und eine weitere elektrische Pumpe ergänzen das Kühlmodul. Höhen und Leitungswege sind schematisch.',
    fact: 'Zwei Deckel · zwei Zusatzkühler',
    plates: ['17_1944', '17_1818', '17_1823', '17_1821'],
    callout: '01–09',
  },
  lowTemp: {
    title: 'Niedertemperaturkreis',
    target: [-545, -426, 500],
    description:
      'Der separate Kühler sitzt im Luftstrom vor dem Hauptkühler. Die Schläuche zu Getriebe, Pumpe und Stirnwand sind verkürzt.',
    fact: 'Kühler · Steinschlagschutz · Anschlüsse',
    plates: ['17_1822'],
    callout: '01–16',
  },
  ...vehicleAssemblies,
  batteryLines: {
    title: 'Batteriekühlung',
    target: [545, -426, 0],
    description:
      'Die Leitungen führen durch eine Tülle zu Batterie und Gleichspannungswandler. In der Fahrzeugansicht sind auch Speicher und Wandler sichtbar.',
    fact: 'Vor- und Rücklauf · Leitungsbefestigung',
    plates: ['17_1822'],
    callout: '17–30',
  },
} satisfies Record<string, AssemblyDefinition>;

export type AssemblyId = keyof typeof assemblies;
export const families = {
  'Zylinderkopf und Ventiltrieb': [
    'shroud',
    'harness',
    'ignition',
    'cover',
    'valvetronic',
    'cams',
    'valves',
    'headbolts',
    'head',
    'inlet',
    'exhaust',
    'gasket',
  ],
  'Kurbeltrieb und Block': ['block', 'pistons', 'caps', 'crank', 'mains', 'balance', 'flywheel', 'starter'],
  Steuertrieb: ['chain', 'vanos', 'solenoids', 'timingcase'],
  'Luft und Kraftstoff': [
    'airbox',
    'turbo',
    'aftertreatment',
    'hotpipe',
    'intercooler',
    'coldpipe',
    'intake',
    'high',
    'low',
  ],
  Fahrzeugkühlung: ['radiator', 'reservoir', 'lowTemp', 'batteryLines'],
  Schmierung: ['pan', 'oilpump', 'filter', 'cartridge'],
  'Nebenaggregate und Kühlung': ['belt', 'water', 'thermostat', 'ac'],
  Kraftübertragung: [
    'transmission',
    'shiftControl',
    'gearboxWiring',
    'transfer',
    'frontDrives',
    'propShaft',
    'rearAxle',
  ],
  Fahrwerk: ['engineMounts', 'subframe', 'struts', 'steering'],
  Bordnetz: ['energy', 'lowVoltage', 'powerCables', 'vehicleHarness'],
  'Tank und Abgas': ['fuelTank', 'delivery', 'fuelRoute', 'tailpipe', 'heatFloor'],
  Karosserie: ['engineBay', 'frontPanel', 'hood'],
  Klimaanlage: ['refrigerant', 'climate', 'heaterCircuit', 'airDucts', 'ventilation'],
} satisfies Record<string, AssemblyId[]>;
