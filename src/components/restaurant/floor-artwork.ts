import groundFloor from '../../assets/restaurant/floor-1.svg?raw';
import upperFloor from '../../assets/restaurant/floor-2.svg?raw';

export interface SeatArtwork {
  id: string;
  markup: string;
  x: number;
  y: number;
  width: number;
  height: number;
  labelSize: number;
  capacitySize: number;
}

interface FloorArtwork {
  background: string;
  seats: SeatArtwork[];
}

const preparedFloors = new Map<number, FloorArtwork>();

/** Split the checked-in, owner-supplied SVG into fixed architecture and live seating. */
export function getFloorArtwork(floor: number): FloorArtwork {
  const cached = preparedFloors.get(floor);
  if (cached) return cached;
  const document = new DOMParser().parseFromString(floor === 1 ? groundFloor : upperFloor, 'image/svg+xml');
  const svg = document.documentElement;
  // Only bundled local artwork enters innerHTML. Reject executable/external SVG content.
  if (svg.localName !== 'svg' || svg.getAttribute('viewBox') !== '0 0 1200 840'
    || svg.querySelector('parsererror, script, foreignObject, image, use, style')
    || [...svg.querySelectorAll('*')].some(element => [...element.attributes].some(attribute =>
      /^on/i.test(attribute.name) || /href$/i.test(attribute.name)))) {
    throw new Error('Invalid restaurant floor artwork');
  }

  const seats = [...svg.querySelectorAll<SVGGElement>('g[data-seats]')].map(group => {
    const surface = [...group.children].find(element => ['rect', 'circle'].includes(element.localName)
      && element.hasAttribute('stroke') && element.getAttribute('fill') !== 'none');
    if (!surface) throw new Error(`Missing seat surface: ${group.id}`);
    const number = (attribute: string) => Number(surface.getAttribute(attribute));
    const circle = surface.localName === 'circle';
    const width = circle ? number('r') * 2 : number('width');
    const height = circle ? number('r') * 2 : number('height');
    const x = circle ? number('cx') : number('x') + width / 2;
    const y = circle ? number('cy') : number('y') + height / 2;
    const labels = [...group.querySelectorAll(':scope > text')];
    const labelSize = Number(labels[0]?.getAttribute('font-size')) || 13;
    const capacitySize = Number(labels[1]?.getAttribute('font-size')) || 9;
    surface.classList.add('seat-surface');
    // The example's selected tables and faded rooms are illustrative, not live availability.
    group.querySelectorAll(':scope > text, :scope > polyline').forEach(element => element.remove());
    const seat = { id: group.id, markup: group.innerHTML, x, y, width, height, labelSize, capacitySize };
    group.remove();
    return seat;
  });
  const artwork = { background: svg.innerHTML, seats };
  preparedFloors.set(floor, artwork);
  return artwork;
}

/** Patterns and markers stay local when lunch/dinner plans share a document. */
export function scopeArtworkIds(markup: string, prefix: string): string {
  return markup.replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`);
}
