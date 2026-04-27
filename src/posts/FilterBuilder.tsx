import * as React from 'react';
import {
    Box,
    Button,
    IconButton,
    Select,
    MenuItem,
    TextField,
    Typography,
    Stack,
    FormControl,
    InputLabel,
} from '@mui/material';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useTranslate } from 'react-admin';
import { AdvancedFilterState, FilterClause, FilterOperator, LogicalLogic } from './types';

interface FilterBuilderProps {
    state: AdvancedFilterState;
    onChange: (state: AdvancedFilterState) => void;
    onClear: () => void;
}

const FIELDS = [
    { id: 'title', type: 'string' },
    { id: 'views', type: 'number' },
    { id: 'published_at', type: 'date' },
    { id: 'commentable', type: 'boolean' },
];

const OPERATORS: Record<string, { id: FilterOperator; label: string }[]> = {
    string: [
        { id: 'contains', label: 'contains' },
        { id: 'equals', label: 'equals' },
        { id: 'starts_with', label: 'starts_with' },
    ],
    number: [
        { id: 'equals', label: 'equals' },
        { id: 'greater_than', label: 'greater_than' },
        { id: 'less_than', label: 'less_than' },
    ],
    date: [
        { id: 'equals', label: 'equals' },
        { id: 'before', label: 'before' },
        { id: 'after', label: 'after' },
    ],
    boolean: [
        { id: 'equals', label: 'equals' },
    ],
};

const FilterClauseRow = ({
    clause,
    index,
    onChange,
    onRemove,
}: {
    clause: FilterClause;
    index: number;
    onChange: (index: number, clause: FilterClause) => void;
    onRemove: (index: number) => void;
}) => {
    const translate = useTranslate();
    const fieldConfig = FIELDS.find(f => f.id === clause.field) || FIELDS[0];
    const operators = OPERATORS[fieldConfig.type];

    const handleFieldChange = (e: any) => {
        const newField = e.target.value;
        const newConfig = FIELDS.find(f => f.id === newField)!;
        onChange(index, {
            field: newField,
            operator: OPERATORS[newConfig.type][0].id,
            value: newConfig.type === 'boolean' ? false : '',
        });
    };

    const handleOperatorChange = (e: any) => {
        onChange(index, { ...clause, operator: e.target.value });
    };

    const handleValueChange = (e: any) => {
        let val = e.target.value;
        if (fieldConfig.type === 'number') val = parseInt(val, 10);
        if (fieldConfig.type === 'boolean') val = val === 'true';
        onChange(index, { ...clause, value: val });
    };

    return (
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
            <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>{translate('resources.posts.fields.' + clause.field, { defaultValue: clause.field })}</InputLabel>
                <Select
                    value={clause.field}
                    label={translate('resources.posts.fields.' + clause.field, { defaultValue: clause.field })}
                    onChange={handleFieldChange}
                >
                    {FIELDS.map(f => (
                        <MenuItem key={f.id} value={f.id}>
                            {translate('resources.posts.fields.' + f.id, { defaultValue: f.id })}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 150 }}>
                <Select
                    value={clause.operator}
                    onChange={handleOperatorChange}
                >
                    {operators.map(op => (
                        <MenuItem key={op.id} value={op.id}>
                            {translate('advanced_filter.operators.' + op.id, { defaultValue: op.label })}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            {fieldConfig.type === 'boolean' ? (
                <FormControl size="small" sx={{ minWidth: 150 }}>
                    <Select
                        value={String(clause.value)}
                        onChange={handleValueChange}
                    >
                        <MenuItem value="true">{translate('ra.boolean.true')}</MenuItem>
                        <MenuItem value="false">{translate('ra.boolean.false')}</MenuItem>
                    </Select>
                </FormControl>
            ) : (
                <TextField
                    size="small"
                    type={fieldConfig.type === 'date' ? 'date' : fieldConfig.type === 'number' ? 'number' : 'text'}
                    value={clause.value}
                    onChange={handleValueChange}
                    sx={{ minWidth: 150 }}
                    InputLabelProps={fieldConfig.type === 'date' ? { shrink: true } : undefined}
                />
            )}

            <IconButton onClick={() => onRemove(index)} size="small" color="error">
                <RemoveCircleOutlineIcon />
            </IconButton>
        </Stack>
    );
};

export const FilterBuilder = ({ state, onChange, onClear }: FilterBuilderProps) => {
    const translate = useTranslate();

    const addClause = () => {
        const newClause: FilterClause = {
            field: 'title',
            operator: 'contains',
            value: '',
        };
        onChange({ ...state, clauses: [...state.clauses, newClause] });
    };

    const removeClause = (index: number) => {
        const newClauses = state.clauses.filter((_, i) => i !== index);
        onChange({ ...state, clauses: newClauses });
    };

    const updateClause = (index: number, clause: FilterClause) => {
        const newClauses = [...state.clauses];
        newClauses[index] = clause;
        onChange({ ...state, clauses: newClauses });
    };

    const handleLogicChange = (e: any) => {
        onChange({ ...state, logic: e.target.value as LogicalLogic });
    };

    return (
        <Box sx={{ p: 2, border: '1px solid #ccc', borderRadius: 1, mb: 2, bgcolor: 'background.paper' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                    <Typography variant="h6">{translate('advanced_filter.title', { defaultValue: 'Advanced Filter' })}</Typography>
                    <FormControl size="small">
                        <Select value={state.logic} onChange={handleLogicChange}>
                            <MenuItem value="AND">AND</MenuItem>
                            <MenuItem value="OR">OR</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>
                <Button
                    startIcon={<DeleteOutlineIcon />}
                    onClick={onClear}
                    color="error"
                    size="small"
                >
                    {translate('advanced_filter.clear_all', { defaultValue: 'Clear All' })}
                </Button>
            </Stack>

            {state.clauses.map((clause, index) => (
                <FilterClauseRow
                    key={index}
                    clause={clause}
                    index={index}
                    onChange={updateClause}
                    onRemove={removeClause}
                />
            ))}

            <Button
                startIcon={<AddCircleOutlineIcon />}
                onClick={addClause}
                variant="outlined"
                size="small"
                sx={{ mt: 1 }}
            >
                {translate('advanced_filter.add_clause', { defaultValue: 'Add Clause' })}
            </Button>
        </Box>
    );
};
