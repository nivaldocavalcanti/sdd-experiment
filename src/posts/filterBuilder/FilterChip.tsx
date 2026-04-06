import React from 'react';
import Chip from '@mui/material/Chip';
import { FIELD_DEFINITIONS } from './fieldDefinitions';
import type { FilterClause } from './types';

export interface FilterChipProps {
  clause: FilterClause;
  onRemove: (id: string) => void;
}

function getSummary(clause: FilterClause): string {
  const fieldDef = FIELD_DEFINITIONS.find((f) => f.name === clause.field);
  const fieldLabel = fieldDef ? fieldDef.label : clause.field;

  switch (clause.operator) {
    case 'equals':
      return `${fieldLabel} = ${clause.value}`;
    case 'contains':
      return `${fieldLabel} contains ${clause.value}`;
    case 'range':
      return `${fieldLabel} from ${clause.value} to ${clause.valueTo}`;
    default:
      return `${fieldLabel} ${clause.operator} ${clause.value}`;
  }
}

const FilterChip: React.FC<FilterChipProps> = ({ clause, onRemove }) => {
  return (
    <Chip
      label={getSummary(clause)}
      onDelete={() => onRemove(clause.id)}
      size="small"
    />
  );
};

export default FilterChip;
