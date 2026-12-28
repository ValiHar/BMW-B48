import type { Component } from '../types.ts';
import type { Point3 } from '../../model/types.ts';

// 61_7632 is one main harness. Targets separate its branches in the exploded
// view only. The model describes routing, not pin assignments or wire colours.
function branch(title: string, target: Point3, description: string): Component {
  return {
    title,
    target,
    description,
    plates: ['61_7632'],
    callout: '–',
    fact: 'Kabelbaumzweig · Verlauf angenähert',
  };
}
export const vehicleHarness = {
  dashLoom: branch(
    'Hauptstrang im Innenraum',
    [0, 1560, 0],
    'Vom Anschlussfeld der Zentralelektronik verläuft der Hauptstrang hinter der Instrumententafel. An den Seiten führt er zu den Leitungssträngen in den Schwellern.',
  ),
  bulkheadLoom: branch(
    'Stirnwanddurchführungen',
    [0, 770, 0],
    'Gummitüllen schützen die beiden Leitungsbündel an der Blechkante der Stirnwand. Im Motorraum teilen sich die Stränge zu den Verbrauchern beider Fahrzeugseiten.',
  ),
  distributionLoom: branch(
    'Stromverteiler und IBS',
    [-1380, 1180, 0],
    'Am Plusverteiler zweigt die Versorgung für die Fahrzeugelektrik ab. Die dünne Signalleitung am Minuspol gehört zum intelligenten Batteriesensor.',
  ),
  dmeBodyLoom: branch(
    'Anschluss der DME',
    [-1400, 560, 0],
    'Die sechste Steckerkammer der Motorelektronik nimmt den fahrzeugseitigen Leitungsstrang auf. Die fünf übrigen Stecker gehören zum Motorkabelbaum.',
  ),
  coolingLoom: branch(
    'Lüfter und Drucksensor',
    [-1550, -270, 0],
    'Dieser Zweig führt zum elektrischen Kühlerlüfter und zum Drucksensor an der Kältemittelleitung.',
  ),
  chassisLoom: branch(
    'Radgeber und Höhenstand',
    [0, -240, 0],
    'Die Leitungen der beiden vorderen Raddrehzahlfühler treffen im Radhaus auf den Fahrzeugkabelbaum. Ein weiterer Abzweig führt zum vorderen Höhenstandssensor.',
  ),
  steeringLoom: branch(
    'Servolenkung',
    [1490, 600, 0],
    'Die Leitungen laufen zum Steuergerät am Lenkgetriebe. Versorgung und Steuersignale erreichen es über getrennte Stecker.',
  ),
  climateSupplyLoom: branch(
    'Anschluss des Klimageräts',
    [1350, 1230, 0],
    'Hinter der Instrumententafel trifft die Fahrzeugleitung auf den lokalen Kabelsatz des Klimageräts. Dieser verteilt die Leitungen an Gebläse, Klappen und Sensoren.',
  ),
  feedPressureLoom: branch(
    'Kraftstoffdrucksensor',
    [1500, 10, 0],
    'Der Abzweig am vorderen Boden führt zum Drucksensor im Kraftstoffvorlauf.',
  ),
  rearSupplyLoom: branch(
    'Linker Schweller',
    [-1320, -1250, 0],
    'Der linke Strang verläuft am Boden zum Hinterwagen. Dort zweigen die Leitungen für Hinterachsantrieb und Speicherüberwachung ab.',
  ),
  fuelSignalLoom: branch(
    'Kraftstoffförderung',
    [360, -1240, 0],
    'Der rechte Strang führt zur Kraftstoffförderung am Tank. Hier liegen die Anschlüsse für Fördermodul und Füllstandserfassung.',
  ),
  rearDriveLoom: branch(
    'Kupplung und Höhenstand',
    [1690, -1010, 0],
    'Vom hinteren Leitungssatz zweigen Leitungen zur geregelten Hinterachskupplung und zum hinteren Höhenstandssensor ab.',
  ),
  storageSignalLoom: branch(
    'Speicher und Wandler',
    [1350, 1740, 0],
    'Die dünnen Anschlüsse an 48-V-Speicher und DC/DC-Wandler übertragen Signale. Die dicken Batterieleitungen sind separat dargestellt.',
  ),
};
