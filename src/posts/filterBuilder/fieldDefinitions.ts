import type { FieldDefinition } from './types';

export const FIELD_DEFINITIONS: FieldDefinition[] = [
  {
    name: 'title',
    label: 'Title',
    type: 'text',
    supportedOperators: ['equals', 'contains'],
  },
  {
    name: 'status',
    label: 'Status',
    type: 'enum',
    enumValues: ['published', 'draft'],
    supportedOperators: ['equals'],
  },
  {
    name: 'published_at',
    label: 'Published At',
    type: 'date',
    supportedOperators: ['equals', 'range'],
  },
  {
    name: 'views',
    label: 'Views',
    type: 'numeric',
    supportedOperators: ['equals', 'range'],
  },
  {
    name: 'average_note',
    label: 'Average Note',
    type: 'numeric',
    supportedOperators: ['equals', 'range'],
  },
];
