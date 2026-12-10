import type { Project } from '@/shared/lib/content-types';

export type ProjectNodeId =
  'nachui' | 'registry' | 'cli' | 'support' | 'assistant' | 'assistantApi';

interface NodeShape {
  id: ProjectNodeId;
  slugs: string[];
  col: number;
  row: number;
  parent?: ProjectNodeId;
}

export interface ProjectMapNode {
  key: string;
  id: ProjectNodeId | null;
  project: Project;
  col: number;
  row: number;
  depth: number;
  span: number;
}

export interface ProjectMapLink {
  from: ProjectNodeId;
  to: ProjectNodeId | 'you';
  shape: 'right' | 'left' | 'elbow';
  col: number;
  row: number;
  cols: number;
  rows: number;
}

export interface ProjectMapData {
  nodes: ProjectMapNode[];
  links: ProjectMapLink[];
  showsYou: boolean;
}

const COLUMNS = 4;

const YOU = { col: 3, row: 0 };

const SHAPES: NodeShape[] = [
  { id: 'nachui', slugs: ['nachui'], col: 0, row: 0 },
  { id: 'registry', slugs: ['nachui-registry-api'], col: 1, row: 0, parent: 'nachui' },
  { id: 'cli', slugs: ['nachui-cli'], col: 2, row: 0, parent: 'registry' },
  {
    id: 'support',
    slugs: ['nachui-support-ai', 'asistente-de-soporte-de-nachui'],
    col: 2,
    row: 1,
    parent: 'registry',
  },
  { id: 'assistant', slugs: ['nacho-assistant'], col: 1, row: 2, parent: 'nachui' },
  {
    id: 'assistantApi',
    slugs: ['nacho-assistant-api', 'api-de-asistente-de-nacho'],
    col: 2,
    row: 2,
    parent: 'assistant',
  },
];

const LINKS: [from: ProjectNodeId, to: ProjectNodeId | 'you'][] = [
  ['nachui', 'registry'],
  ['registry', 'cli'],
  ['cli', 'you'],
  ['registry', 'support'],
  ['nachui', 'assistant'],
  ['assistantApi', 'assistant'],
];

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function findShape(project: Project) {
  const names = [project.slug.replace(/-(es|en)$/, ''), slugify(project.title)];
  return SHAPES.find((shape) => shape.slugs.some((slug) => names.includes(slug)));
}

export function buildProjectMap(projects: Project[]): ProjectMapData {
  const known = new Map<ProjectNodeId, Project>();
  const others: Project[] = [];

  for (const project of projects) {
    const shape = findShape(project);
    if (shape && !known.has(shape.id)) known.set(shape.id, project);
    else others.push(project);
  }

  const nodes: ProjectMapNode[] = [];

  for (const { id, col, row, parent } of SHAPES) {
    const project = known.get(id);
    if (!project) continue;
    const parentIndex = nodes.findIndex((node) => node.id === parent);
    nodes.push({
      key: id,
      id,
      project,
      col,
      row,
      depth: parentIndex === -1 ? 0 : nodes[parentIndex].depth + 1,
      span: parentIndex === -1 ? 0 : nodes.length - parentIndex,
    });
  }

  const firstFreeRow = nodes.reduce((last, node) => Math.max(last, node.row + 1), 0);

  others.forEach((project, index) => {
    nodes.push({
      key: project.slug,
      id: null,
      project,
      col: index % COLUMNS,
      row: firstFreeRow + Math.floor(index / COLUMNS),
      depth: 0,
      span: 0,
    });
  });

  const links = LINKS.flatMap(([from, to]): ProjectMapLink[] => {
    const start = nodes.find((node) => node.id === from);
    const end = to === 'you' ? YOU : nodes.find((node) => node.id === to);
    if (!start || !end) return [];
    const shape = end.row !== start.row ? 'elbow' : end.col > start.col ? 'right' : 'left';
    return [
      {
        from,
        to,
        shape,
        col: start.col,
        row: start.row,
        cols: end.col - start.col,
        rows: end.row - start.row,
      },
    ];
  });

  return { nodes, links, showsYou: known.has('cli') };
}

export function isNear(map: ProjectMapData, selected: ProjectMapNode, node: ProjectMapNode) {
  if (!selected.id || !node.id || selected.id === node.id) return false;
  const pair = [selected.id, node.id];
  return map.links.some((link) => pair.includes(link.from) && pair.some((id) => id === link.to));
}
