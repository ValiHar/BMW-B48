import type { Component } from '../types.ts';
import { placed, cable } from './part.ts';

export const electrical = {
  harness: {
    sensors1: cable(
      'Sensormodul 1',
      '01',
      [-450, -60, 0],
      'Grün markiert den unteren Strang zu den Gebern am Block, zur Ölwanne, zur Tankentlüftung und zum Wärmemanagement einschließlich Zusatzpumpe und Absperrventil.',
    ),
    sensors2: cable(
      'Sensormodul 2',
      '02',
      [-450, 585, 0],
      'Blau markiert den oberen Strang mit Abzweigen zu Zündspulen, Nockenwellensensoren, VANOS, Ansaugung, Turbolader, beiden Lambdasonden und Differenzdrucksensor.',
    ),
    servoLead: cable(
      'Valvetronic-Leitung',
      '03',
      [430, 805, 0],
      'Der rote Strang führt zum Stellmotor. Der Verlauf unter der Motorabdeckung ist angenähert.',
    ),
    injectionLead: cable(
      'Injektorleitung',
      '04',
      [430, 525, 0],
      'Violett markiert die Leitung zu den vier Direkteinspritzventilen und die Verbindung zum Railadapter.',
    ),
    gearboxLead: cable(
      'Getriebestrang',
      '05',
      [430, -80, 0],
      'Drei türkis markierte Abzweige treffen auf den Getriebekabelbaum. Leitungswege und Kontaktbild sind schematisch.',
    ),
    portAdapter: {
      ...cable(
        'Railadapter',
        '06',
        [430, 305, 0],
        'Vier kurze Leitungen verbinden die Saugrohrinjektoren mit dem braun markierten Adapter. Er ist auch auf der Niederdruckzeichnung als Position 06 zu sehen.',
      ),
      plates: ['12_2916', '13_2533'],
    },
    duct: cable(
      'Kabelkanal',
      '07',
      [-705, -540, 0],
      'Der geteilte Kanal bündelt die Leitungen. Zwei Schrauben fixieren den Halter.',
    ),
    ductScrews: cable(
      'Kanalschrauben',
      '08',
      [-705, -692, 0],
      'Zwei ISA-Schrauben M6 × 20 halten den Kanal an den beiden seitlichen Befestigungsaugen.',
    ),
    dummyPlug: cable(
      'Blindstecker',
      '09',
      [-360, 343, 0],
      'Ein Blindstecker schützt den freien Anschluss von Sensormodul 2. Die Position am Strang ist angenähert.',
    ),
    dmeHolder: placed(
      'DME-Halter',
      '12_2902',
      '03, 04, 07, 08',
      [855, -73, 0],
      'Der Kunststoffträger nimmt das Steuergerät auf. Seitliche Laschen und ein unterer Steg halten das Gehäuse.',
    ),
    dmeCover: placed(
      'DME-Abdeckung',
      '12_2902',
      '01',
      [855, -411, 0],
      'Die abnehmbare Kappe schützt die Steckerseite des Steuergeräts.',
    ),
    dme: {
      title: 'Motorsteuergerät',
      plates: ['12_2915'],
      callout: '01',
      target: [830, 345, 0],
      description:
        'Die digitale Motorelektronik verarbeitet Sensorsignale und steuert die Aktoren. Das Gehäuse hat sechs Steckplätze. Einbauort und Zuordnung der Stecker sind schematisch.',
    },
    positive: {
      title: 'Starterleitung',
      plates: ['12_2912'],
      callout: '01',
      target: [430, -612, 0],
      description:
        'Die dicke Plusleitung endet am Anschluss des Anlassers. Der fahrzeugseitige Abschnitt zur Batterie ist verkürzt.',
    },
    ground: {
      title: 'Masseband',
      plates: ['12_2900'],
      callout: '01, 02',
      target: [-270, -582, 0],
      description:
        'Das kurze Massekabel verbindet das Aggregat mit der Karosserie. Die zweite Öse zeigt zum ausgelassenen Fahrzeugaufbau.',
    },
    pdm: placed(
      'Versorgungsmodul Z67',
      '12_3493',
      '01',
      [1240, 324, 0],
      'Das integrierte Versorgungsmodul hat sieben Anschlussfelder. Die Darstellung zeigt die Form der Steckerkammern ohne elektrische Pinbelegung.',
    ),
    pdmLead: placed(
      'SVM-Versorgungsleitung',
      '12_3493',
      '02',
      [1232, 89, 0],
      'Kurze Leitung mit Anschlussstecker und Ringöse am Modul Z67.',
    ),
    pdmLid: placed(
      'PDM-Abdeckung',
      '12_2902',
      '02',
      [1184, 544, 0],
      'Der Schutzdeckel überdeckt die Anschlussseite des Versorgungsmoduls.',
    ),
    ignitionLid: placed(
      'Abdeckung ZSK/VVT',
      '12_2902',
      '05',
      [875, 636, 0],
      'Deckel des Leitungsabgangs zu Zündung und Ventilhubsteuerung.',
    ),
    sensorLid: placed(
      'Abdeckung SENS',
      '12_2902',
      '06',
      [873, 804, 0],
      'Die Kappe schützt den Abgang der Sensorleitung.',
    ),
    positiveNut: placed(
      'Polmutter',
      '12_2912',
      '02',
      [875, -731, 0],
      'Eine M8-Mutter klemmt den Anschluss am fahrzeugseitigen Leitungsende.',
    ),
    positiveClips: placed(
      'Kabelschellen',
      '12_2912',
      '07',
      [-394, -839, 0],
      'Drei Klammern halten den Plusstrang. Mehrere Nummern sind Ausführungen derselben Position.',
    ),
    positiveClip: placed(
      'Leitungshalter NW12–13',
      '12_2912',
      '08',
      [1104, -711, 0],
      'Der kleine Halter greift um die Starterleitung.',
    ),
    positiveLid: placed(
      'Pluspolabdeckung',
      '12_2912',
      '09',
      [1240, -443, 0],
      'Schutzhaube der Klemme am verkürzten Batterieanschluss.',
    ),
    positiveBoot: placed(
      'Starterkappe',
      '12_2912',
      '04',
      [1255, -244, 0],
      'Die elastische Kappe umschließt den Anschluss des Anlassers.',
    ),
    positiveNuts: placed(
      'Bundmuttern',
      '12_2912',
      '03',
      [25, -942, 0],
      'Zwei M8-Bundmuttern gehören zu den Abgängen der Plusleitung.',
    ),
  },
} satisfies Record<string, Record<string, Component>>;
