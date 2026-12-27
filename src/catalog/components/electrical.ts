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
      'Türkis markiert die Verbindung zur Getriebeseite. Die freien Steckverbinder zeigen die Grenze des Modells.',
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
      callout: '01, 03–05',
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
  },
} satisfies Record<string, Record<string, Component>>;
