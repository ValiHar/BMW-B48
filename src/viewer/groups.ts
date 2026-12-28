import { fittedView } from './connections.ts';
import { vehicleSections } from './vehicleSections.ts';
import { systems, systemIds, type SystemId } from './systems.ts';
import {
  assemblyIds,
  families,
  members,
  parentOf,
  type AssemblyId,
  type BreakdownId,
  type MeshId,
  type PartId,
} from '../catalog/index.ts';
import { casingParts } from './casings.ts';
import { movingParts } from './crankMotion.ts';
import type { Route, Family } from './navigation.ts';

// A family is a list of assemblies. A filter within an assembly contains only
// physical meshes. Neither changes the mounting points or explosion paths.
type Sections<Id> = Record<string, Id[]>;
const familySections: Record<Family, Sections<AssemblyId>> = {
  'Zylinderkopf und Ventiltrieb': {
    Aufbau: ['shroud', 'cover', 'head', 'headbolts', 'gasket'],
    Ventiltrieb: ['valvetronic', 'cams', 'valves', 'inlet', 'exhaust'],
    Elektrik: ['harness', 'ignition'],
  },
  'Kurbeltrieb und Block': {
    Kurbeltrieb: ['crank', 'pistons', 'caps', 'mains'],
    'Block & Ausgleich': ['block', 'balance'],
    Startsystem: ['starter', 'flywheel'],
  },
  Kraftübertragung: {
    Getriebe: ['transmission', 'shiftControl', 'gearboxWiring'],
    Vorderachse: ['transfer', 'frontDrives'],
    Hinterachse: ['propShaft', 'rearAxle'],
  },
  Fahrwerk: { Lager: ['engineMounts'], Aufhängung: ['subframe', 'struts'], Lenkung: ['steering'] },
  Bordnetz: {
    '48 V': ['energy'],
    '12 V': ['lowVoltage'],
    Leitungen: ['powerCables'],
    Kabelbaum: ['vehicleHarness'],
  },
  'Tank und Abgas': {
    Tank: ['fuelTank', 'delivery'],
    Leitungen: ['fuelRoute'],
    Abgas: ['tailpipe', 'heatFloor'],
  },
  Karosserie: { Aufbau: ['engineBay'], Front: ['frontPanel'], Haube: ['hood'] },
  Klimaanlage: {
    Kältemittel: ['refrigerant'],
    Heizung: ['climate', 'heaterCircuit'],
    Luftkanäle: ['airDucts', 'ventilation'],
  },
  Steuertrieb: { Kette: ['chain', 'timingcase'], VANOS: ['vanos', 'solenoids'] },
  'Luft und Kraftstoff': {
    Ansaugung: ['airbox', 'hotpipe', 'intercooler', 'coldpipe', 'intake'],
    Abgas: ['turbo', 'aftertreatment'],
    Einspritzung: ['high', 'low'],
  },
  Fahrzeugkühlung: { Kühlmodul: ['radiator', 'reservoir'], Niedertemperatur: ['lowTemp', 'batteryLines'] },
  Schmierung: { Ölversorgung: ['pan', 'oilpump'], Filter: ['filter', 'cartridge'] },
  'Nebenaggregate und Kühlung': { Riementrieb: ['belt', 'ac'], Kühlung: ['water', 'thermostat'] },
};

const circuits: Partial<Record<BreakdownId, Sections<MeshId>>> = {
  ...vehicleSections,
  radiator: {
    Wärmetauscher: [
      'radiatorCore',
      'radiatorMounts',
      'radiatorBearings',
      'radiatorClips',
      'radiatorScrews',
      'radiatorMountBolts',
    ],
    Luftführung: ['radiatorTop', 'radiatorUpperSides', 'radiatorLowerSides', 'radiatorFoam', 'radiatorSeal'],
    Lüfter: ['radiatorFan', 'fanShroud', 'fanScrewSet', 'fanScrew'],
  },
  reservoir: {
    Behälter: ['mainTank', 'reservoirCaps', 'secondaryTank', 'tankGrommet', 'tankBolts', 'tankLatch'],
    Zusatzkühler: [
      'remoteRadiators',
      'remoteGuards',
      'remoteScrews',
      'remoteHose',
      'remoteSupply',
      'remoteClamp',
      'remoteSupports',
      'remoteReturn',
      'remoteClips',
    ],
    Pumpe: ['heaterPump', 'heaterHolder', 'heaterBracket', 'heaterNuts', 'gearboxCoolant'],
  },
  lowTemp: {
    Kühler: [
      'ltCore',
      'ltGuard',
      'ltDctHose',
      'ltDctClip',
      'ltCoreHose',
      'ltHoseClips',
      'ltTankHose',
      'ltDctTank',
      'ltTankClip',
    ],
    Leitungen: [
      'ltPumpIn',
      'ltPipeClips',
      'ltLineClip',
      'ltMountClip',
      'ltPumpOut',
      'ltDoubleClip',
      'ltCowlReturn',
    ],
  },
  batteryLines: {
    Leitungen: [
      'btFeed',
      'btReturn',
      'btFeedHose',
      'btReturnHose',
      'btGrommet',
      'btBatteryIn',
      'btConverterIn',
      'btConverterOut',
    ],
    Halter: ['btSixClips', 'btCapNuts', 'btTripleClip', 'btTripleClips', 'btDoubleClips', 'btNuts'],
  },
  harness: {
    Leitungen: [
      'sensors1',
      'sensors2',
      'servoLead',
      'injectionLead',
      'gearboxLead',
      'portAdapter',
      'dummyPlug',
    ],
    Steuergerät: ['dme', 'dmeHolder', 'dmeCover', 'duct', 'ductScrews'],
    Strom: [
      'positive',
      'ground',
      'positiveNut',
      'positiveClips',
      'positiveClip',
      'positiveLid',
      'positiveBoot',
      'positiveNuts',
    ],
    Verteilung: ['pdm', 'pdmLead', 'pdmLid', 'ignitionLid', 'sensorLid'],
  },
  block: {
    Gehäuse: ['crankcase', 'endCovers', 'blockPlug'],
    Ölsystem: ['oilJets', 'oilValve', 'oilBaffle', 'baffleBolts'],
    Sensoren: ['knock', 'pressure', 'temperature'],
  },
  cover: {
    Haube: ['lid', 'lidSeal', 'filler', 'lidBolts', 'coverDecal', 'coverClip'],
    Entlüftung: ['breather', 'scavenge', 'ventSeals'],
    Sensoren: ['camSensors'],
  },
  head: {
    Kopf: ['headCasting', 'bleedFitting', 'coolantSender', 'headPlugs'],
    Lagerrahmen: ['camSleeves', 'camShortBolts', 'camLongBolts'],
    Anbau: ['headBracket', 'liftingEye', 'headFlangeBolts', 'headStuds', 'headPins'],
  },
  chain: {
    Kette: ['timingChain', 'slide', 'guide', 'shoe'],
    Lagerung: ['railPins', 'railHeadPin', 'plunger', 'tensionSeal'],
  },
  turbo: {
    Lader: ['charger', 'recirculation', 'wastegate', 'turbineGasket'],
    Leitungen: ['turboOil', 'turboWater', 'coolantClip'],
  },
  timingcase: {
    Deckel: ['caseBase', 'caseTop', 'crankSeal'],
    Befestigung: ['caseBolts', 'caseDowels', 'caseVertical'],
    Geber: ['triggerWheel', 'crankSensor'],
  },
  aftertreatment: {
    Filter: ['catalyst', 'clampSet'],
    Sensorik: ['regulatingProbe', 'monitorProbe', 'probeClip', 'filterPressure', 'pressurePipes'],
    Hitzeschutz: ['manifoldShield', 'upperShield', 'lowerShield', 'shieldBracket', 'shieldScrews'],
    Stützen: ['catSupportUpper', 'catSupportLower', 'catBolts', 'catNuts', 'catTappingBolts', 'catBushes'],
  },
  intake: {
    Luftweg: ['manifold', 'manifoldSeals', 'throttle', 'throttleSeal', 'adapter', 'shutoff'],
    Entlüftung: ['purgeHoses', 'purgeValve', 'jetPump'],
    Sensoren: ['mapSensor', 'boostSensor'],
    Halter: ['manifoldBolts', 'inletClip', 'rearClip', 'intakeTie', 'manifoldClips'],
  },
  high: {
    Versorgung: ['fuelPump', 'fuelPumpCap', 'fuelPumpTappet', 'fuelLines'],
    Rail: ['rail', 'railBolts', 'railSender'],
    Injektoren: ['direct', 'retainers'],
  },
  pan: {
    Halter: ['sumpBracket', 'sumpBracketBolt', 'sumpClip', 'sumpClipBolt'],
    Schrauben: ['sumpLongBolt', 'sumpRearBolts', 'sumpBolts'],
    Wanne: ['sump', 'sumpPlug', 'drain', 'drainSeal'],
    Ölstand: ['level', 'levelSeal', 'senderStuds'],
  },
  water: {
    Pumpe: ['waterRotor', 'pumpBolts', 'pumpGasket', 'waterPipe'],
    Träger: ['pumpSupport', 'supportSeal', 'supportBolts', 'pumpDowels'],
  },
  thermostat: {
    Regelung: ['heatModule', 'heatSeals', 'auxPump', 'auxBracket', 'coolantValve'],
    Leitungen: ['auxHose', 'headHose', 'heatHose', 'coolantClipPair', 'cutoffLine'],
    Kühler: ['radiatorIn', 'radiatorReturn'],
  },
};
const housing: Sections<AssemblyId> = {
  Oben: ['shroud', 'cover', 'head', 'gasket'],
  Unten: ['block', 'pan'],
  Steuerseite: ['timingcase'],
};
const inner: AssemblyId[] = [
  'cams',
  'valvetronic',
  'valves',
  'inlet',
  'exhaust',
  'pistons',
  'caps',
  'crank',
  'mains',
  'balance',
  'chain',
  'vanos',
  'oilpump',
];
const remoteParts = new Set<AssemblyId>([
  'batteryLines',
  'energy',
  'powerCables',
  'rearAxle',
  'propShaft',
  'airDucts',
  'ventilation',
  ...families['Tank und Abgas'],
]);
const expand = (ids: AssemblyId[]) => ids.flatMap((id) => members[id]);
export const palette = [
  '#7addc0',
  '#a0b7ff',
  '#e5b3e8',
  '#e7d483',
  '#75c7e9',
  '#e19bac',
  '#b2d588',
  '#bca4fe',
  '#94c8ed',
];

export interface Section {
  title: string;
  ids: MeshId[];
  family?: Family;
  system?: SystemId;
}
// The overview filters span several systems, while the visibility tree
// always uses the same primary hierarchy as the header.
const transmissionSections: Sections<AssemblyId> = {
  Getriebe: ['transmission'],
  Steuerung: ['shiftControl'],
  Kabelbaum: ['gearboxWiring'],
};
const overviewFilters = {
  Motorraum: assemblyIds.filter((id) => !remoteParts.has(id)),
  Antrieb: [...families.Kraftübertragung, ...families.Fahrwerk],
  Versorgung: [...families.Bordnetz, ...families['Tank und Abgas'], 'batteryLines'],
  Aufbau: [...families.Karosserie, ...families.Klimaanlage],
} satisfies Sections<AssemblyId>;
const remoteLoom = new Set<MeshId>(vehicleSections.vehicleHarness.Hinterwagen);
const combinedViews = Object.values(overviewFilters).map(expand);
combinedViews[0] = combinedViews[0].filter((id) => !remoteLoom.has(id));

function engineSections(internal: boolean) {
  return (Object.keys(families) as Family[])
    .filter((family) => systems.motor.roots.includes(families[family][0]))
    .map((family) => ({
      family,
      title: family,
      ids: expand(families[family].filter((id) => !internal || inner.includes(id))),
    }))
    .filter((section) => section.ids.length);
}

function sections(route: Route): Section[] {
  switch (route.kind) {
    case 'overview':
      return systemIds
        .map((system) => ({
          system,
          title: systems[system].title,
          ids: expand(systems[system].roots.filter((id) => !route.bay || !remoteParts.has(id))).filter(
            (id) => !route.bay || !remoteLoom.has(id),
          ),
        }))
        .filter((section) => section.ids.length);
    case 'innenleben':
      return engineSections(true);
    case 'system': {
      if (route.id === 'motor') return engineSections(false);
      const roots: AssemblyId[] = systems[route.id].roots;
      // Most systems correspond to one existing family. The gearbox
      // and xDrive have separate filters within Kraftübertragung.
      const family = (Object.keys(families) as Family[]).find((name) =>
        families[name].some((root) => root === roots[0]),
      )!;
      const entries = route.id === 'getriebe' ? transmissionSections : familySections[family];
      return Object.entries(entries)
        .map(([title, ids]) => ({
          title,
          ids: expand(ids.filter((id) => roots.includes(id))),
        }))
        .filter((section) => section.ids.length);
    }
    case 'gehaeuse':
      return Object.entries(housing).map(([title, roots]) => ({
        title,
        ids: expand(roots).filter((id) => casingParts.has(id)),
      }));
    case 'group':
      return Object.entries(familySections[route.name]).map(([title, roots]) => ({
        title,
        ids: expand(roots),
      }));
    case 'assembly':
      return Object.entries(circuits[route.id] ?? { Einzelteile: members[route.id] }).map(([title, ids]) => ({
        title,
        ids,
      }));
    case 'luftweg':
      // Pressure relief flaps open directly to the cabin. Only the supply
      // outlets, intake, heater and distribution paths belong here.
      return [
        {
          title: 'Luftweg',
          ids: [
            ...members.ventilation.filter((id) => id !== 'extractorVents'),
            ...members.climate,
            'waterMatrix',
            ...members.airDucts,
          ],
        },
      ];
    case 'kurbeltrieb':
      return [{ title: 'Kurbeltrieb', ids: [...movingParts] }];
  }
}

// Visibility belongs to one route and filter. Hiding a part in the complete
// engine has no effect when opening its assembly to inspect it separately.
export class Groups {
  readonly sections: Section[];
  readonly all: MeshId[];
  readonly colors = new Map<MeshId, string>();
  private hidden = new Map<number, Set<MeshId>>();
  private choices: MeshId[];
  filter = -1;
  colored = false;
  showCasing = false;
  showContext = false;
  contextOpacity(progress: number) {
    if (!this.showContext) return 0;
    const strength =
      this.route.kind === 'system'
        ? 0.2
        : this.route.kind === 'assembly' && this.route.id === 'vehicleHarness'
          ? 0.65
          : 0.92;
    return strength * Math.max(0, 1 - progress / 0.4);
  }
  get canShowCasing() {
    return (
      (this.route.kind === 'assembly' && this.route.id === 'harness') || this.route.kind === 'innenleben'
    );
  }
  casingOpacity(progress: number) {
    return this.showCasing && this.canShowCasing ? 0.58 * Math.max(0, 1 - progress / 0.55) : 0;
  }
  readonly route: Route;
  constructor(route: Route) {
    this.route = route;
    this.showContext = fittedView(route);
    this.showCasing = this.colored = route.kind === 'innenleben';
    if (
      route.kind === 'luftweg' ||
      (route.kind === 'assembly' && route.id === 'vehicleHarness') ||
      (route.kind === 'system' && (route.id === 'klima' || route.id === 'bordnetz'))
    )
      this.colored = true;
    this.sections = sections(route);
    this.all = this.sections.flatMap((section) => section.ids);
    this.choices = this.all;
    if (route.kind === 'overview' && route.bay) this.choose(0);
    this.sections.forEach(({ ids, family }, i) => {
      for (const id of ids) {
        const index =
          route.kind === 'overview'
            ? i
            : family
              ? Object.keys(families).indexOf(family)
              : route.kind === 'assembly'
                ? this.all.indexOf(id)
                : assemblyIds.indexOf(parentOf[id]);
        this.colors.set(id, palette[index % palette.length]);
      }
    });
  }
  get isEngine() {
    return (this.route.kind === 'system' && this.route.id === 'motor') || this.route.kind === 'innenleben';
  }
  get filters() {
    if (this.route.kind === 'overview') return ['Alle', ...Object.keys(overviewFilters)];
    if (this.isEngine) return [];
    return this.sections.length > 1 ? ['Alle', ...this.sections.map((s) => s.title)] : [];
  }
  choose(index: number) {
    if (this.route.kind === 'overview' && this.route.bay && index !== 0) return;
    if (!Number.isInteger(index) || index < -1 || (index >= 0 && index + 1 >= this.filters.length)) return;
    this.filter = index;
    if (index < 0) this.choices = this.all;
    else this.choices = this.route.kind === 'overview' ? combinedViews[index] : this.sections[index].ids;
  }
  get removed() {
    let ids = this.hidden.get(this.filter);
    if (!ids) {
      ids = new Set<MeshId>();
      this.hidden.set(this.filter, ids);
    }
    return ids;
  }
  get visible() {
    const removed = this.removed;
    return new Set(this.choices.filter((id) => !removed.has(id)));
  }
  get units(): PartId[] {
    const ids = [...this.visible];
    return this.route.kind === 'assembly' ||
      this.route.kind === 'luftweg' ||
      this.route.kind === 'kurbeltrieb'
      ? ids
      : [...new Set(ids.map((id) => parentOf[id]))];
  }
  matches(id: PartId) {
    return this.choices.filter((m) => m === id || parentOf[m] === id);
  }
  reveal(id: PartId) {
    if (!this.matches(id).length) this.choose(-1);
    const matches = this.matches(id);
    if (matches.some((mesh) => !this.removed.has(mesh))) return;
    for (const mesh of matches) this.removed.delete(mesh);
  }
  canHide(ids: MeshId[]) {
    return this.choices.some((id) => !this.removed.has(id) && !ids.includes(id));
  }
  hide(ids: MeshId[]) {
    if (this.canHide(ids)) {
      const visible = this.visible;
      for (const id of ids) if (visible.has(id)) this.removed.add(id);
    }
  }
  toggle(ids: MeshId[]) {
    const visible = this.visible;
    if (ids.some((id) => !visible.has(id))) {
      for (const id of ids) this.removed.delete(id);
    } else this.hide(ids);
  }
  roots(section: Section) {
    return [...new Set(section.ids.map((id) => parentOf[id]))];
  }
  get rows() {
    return this.sections
      .map((section) => ({ ...section, ids: section.ids.filter((id) => this.choices.includes(id)) }))
      .filter((s) => s.ids.length);
  }
}
