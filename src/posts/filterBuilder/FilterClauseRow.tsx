import React from 'react';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import { FIELD_DEFINITIONS } from './fieldDefinitions';
import type { FilterClause, FilterField, FilterOperator } from './types';

export interface FilterClauseRowProps {
  clause: FilterClause;
  onChange: (clause: FilterClause) => void;
  onRemove: (id: string) => void;
}

const OPERATOR_LABELS: Record<FilterOperator, string> = {
  equals: 'equals',
  contains: 'contains',
  range: 'range',
};

const FilterClauseRow: React.FC<FilterClauseRowProps> = ({ clause, onChange, onRemove }) => {
  const fieldDef = FIELD_DEFINITIONS.find((f) => f.name === clause.field)!;

  const handleFieldChange = (field: FilterField) => {
    const newFieldDef = FIELD_DEFINITIONS.find((f) => f.name === field)!;
    const firstOperator = newFieldDef.supportedOperators[0];
    onChange({ ...clause, field, operator: firstOperator, value: '', valueTo: undefined });
  };

  const handleOperatorChange = (operator: FilterOperator) => {
    onChange({ ...clause, operator, valueTo: operator === 'range' ? '' : undefined });
  };

  const inputType =
    fieldDef.type === 'numeric' && clause.operator === 'range'
      ? 'number'
      : fieldDef.type === 'date'
      ? 'date'
      : 'text';

  return (
    <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
      {/* Field selector */}
      <FormControl size="small" sx={{ minWidth: 140 }}>
        <InputLabel id={`field-label-${clause.id}`}>Field</InputLabel>
        <Select
          labelId={`field-label-${clause.id}`}
          label="Field"
          value={clause.field}
          onChange={(e) => handleFieldChange(e.target.value as FilterField)}
          inputProps={{ 'aria-label': 'Field' }}
        >
          {FIELD_DEFINITIONS.map((f) => (
            <MenuItem key={f.name} value={f.name}>
              {f.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Operator selector — filtered by field type */}
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel id={`op-label-${clause.id}`}>Operator</InputLabel>
        <Select
          labelId={`op-label-${clause.id}`}
          label="Operator"
          value={clause.operator}
          onChange={(e) => handleOperatorChange(e.target.value as FilterOperator)}
          inputProps={{ 'aria-label': 'Operator' }}
        >
          {fieldDef.supportedOperators.map((op) => (
            <MenuItem key={op} value={op}>
              {OPERATOR_LABELS[op]}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Value input(s) */}
      {clause.operator === 'range' ? (
        <>
          <TextField
            size="small"
            label="from"
            type={inputType}
            value={clause.value}
            onChange={(e) => onChange({ ...clause, value: e.target.value })}
            sx={{ width: 130 }}
            inputProps={{ 'aria-label': 'from' }}
          />
          <TextField
            size="small"
            label="to"
            type={inputType}
            value={clause.valueTo ?? ''}
            onChange={(e) => onChange({ ...clause, valueTo: e.target.value })}
            sx={{ width: 130 }}
            inputProps={{ 'aria-label': 'to' }}
          />
        </>
      ) : fieldDef.type === 'enum' ? (
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel id={`val-label-${clause.id}`}>Value</InputLabel>
          <Select
            labelId={`val-label-${clause.id}`}
            label="Value"
            value={clause.value}
            onChange={(e) => onChange({ ...clause, value: e.target.value })}
            inputProps={{ 'aria-label': 'Value' }}
          >
            {(fieldDef.enumValues ?? []).map((v) => (
              <MenuItem key={v} value={v}>
                {v}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ) : (
        <TextField
          size="small"
          label="Value"
          type={inputType}
          value={clause.value}
          onChange={(e) => onChange({ ...clause, value: e.target.value })}
          sx={{ width: 160 }}
          inputProps={{ 'aria-label': 'Value' }}
        />
      )}

      <IconButton
        size="small"
        aria-label="Remove clause"
        onClick={() => onRemove(clause.id)}
      >
        <DeleteIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};

export default FilterClauseRow;
