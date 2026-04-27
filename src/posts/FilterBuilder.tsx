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
    Divider,
} from '@mui/material';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SaveIcon from '@mui/icons-material/Save';
import { useTranslate } from 'react-admin';
import { AdvancedFilterState, FilterClause, FilterOperator, LogicalLogic } from './types';
import { useAdvancedFilter } from './useAdvancedFilter';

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
    onChange,
    onRemove,
}: {
    clause: FilterClause;
    onChange: (id: string, clause: FilterClause) => void;
    onRemove: (id: string) => void;
}) => {
    const translate = useTranslate();
    const fieldConfig = FIELDS.find(f => f.id === clause.field) || FIELDS[0];
    const operators = OPERATORS[fieldConfig.type];

    const handleFieldChange = (e: any) => {
        const newField = e.target.value;
        const newConfig = FIELDS.find(f => f.id === newField)!;
        onChange(clause.id, {
            ...clause,
            field: newField,
            operator: OPERATORS[newConfig.type][0].id,
            value: newConfig.type === 'boolean' ? false : '',
        });
    };

    const handleOperatorChange = (e: any) => {
        onChange(clause.id, { ...clause, operator: e.target.value });
    };

    const handleValueChange = (e: any) => {
        let val = e.target.value;
        if (fieldConfig.type === 'number') val = parseInt(val, 10);
        if (fieldConfig.type === 'boolean') val = val === 'true';
        onChange(clause.id, { ...clause, value: val });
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

            <IconButton onClick={() => onRemove(clause.id)} size="small" color="error">
                <RemoveCircleOutlineIcon />
            </IconButton>
        </Stack>
    );
};

export const FilterBuilder = ({ state, onChange, onClear }: FilterBuilderProps) => {
    const translate = useTranslate();
    const { savedFilters, saveNamedFilter, deleteNamedFilter } = useAdvancedFilter();
    const [filterName, setFilterName] = React.useState('');

    const addClause = () => {
        const newClause: FilterClause = {
            id: Math.random().toString(36).substr(2, 9),
            field: 'title',
            operator: 'contains',
            value: '',
        };
        onChange({ ...state, clauses: [...state.clauses, newClause] });
    };

    const removeClause = (id: string) => {
        const newClauses = state.clauses.filter(c => c.id !== id);
        onChange({ ...state, clauses: newClauses });
    };

    const updateClause = (id: string, clause: FilterClause) => {
        const newClauses = state.clauses.map(c => c.id === id ? clause : c);
        onChange({ ...state, clauses: newClauses });
    };

    const handleLogicChange = (e: any) => {
        onChange({ ...state, logic: e.target.value as LogicalLogic });
    };

    const handleSave = () => {
        if (filterName.trim()) {
            saveNamedFilter(filterName.trim());
            setFilterName('');
        }
    };

    const handleLoad = (name: string) => {
        const filter = savedFilters.find(f => f.name === name);
        if (filter) {
            const { name: _, ...filterState } = filter;
            onChange(filterState);
        }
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

            {state.clauses.map((clause) => (
                <FilterClauseRow
                    key={clause.id}
                    clause={clause}
                    onChange={updateClause}
                    onRemove={removeClause}
                />
            ))}

            <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                <Button
                    startIcon={<AddCircleOutlineIcon />}
                    onClick={addClause}
                    variant="outlined"
                    size="small"
                >
                    {translate('advanced_filter.add_clause', { defaultValue: 'Add Clause' })}
                </Button>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Stack direction="row" spacing={2} alignItems="center">
                <TextField
                    label={translate('advanced_filter.filter_name', { defaultValue: 'Filter Name' })}
                    value={filterName}
                    onChange={(e) => setFilterName(e.target.value)}
                    size="small"
                />
                <Button
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    variant="contained"
                    size="small"
                    disabled={!filterName.trim() || state.clauses.length === 0}
                >
                    {translate('advanced_filter.save_filter', { defaultValue: 'Save' })}
                </Button>

                {savedFilters.length > 0 && (
                    <FormControl size="small" sx={{ minWidth: 200 }}>
                        <InputLabel>{translate('advanced_filter.saved_filters', { defaultValue: 'Saved Filters' })}</InputLabel>
                        <Select
                            value=""
                            label={translate('advanced_filter.saved_filters', { defaultValue: 'Saved Filters' })}
                            onChange={(e) => handleLoad(e.target.value as string)}
                        >
                            {savedFilters.map(f => (
                                <MenuItem key={f.name} value={f.name}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                        <Typography variant="body2">{f.name}</Typography>
                                        <IconButton
                                            size="small"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteNamedFilter(f.name);
                                            }}
                                        >
                                            <DeleteOutlineIcon fontSize="inherit" />
                                        </IconButton>
                                    </Box>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}
            </Stack>
        </Box>
    );
};
