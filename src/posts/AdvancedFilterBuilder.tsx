import * as React from 'react';
import { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    IconButton,
    Stack,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useListFilterContext, useNotify } from 'react-admin';

export type Operator = 'equals' | 'contains' | 'range';
export type LogicalOperator = 'AND' | 'OR';

export interface FilterClause {
    id: string;
    field: string;
    operator: Operator;
    value: any;
}

export interface AdvancedFilterState {
    logicalOperator: LogicalOperator;
    clauses: FilterClause[];
}

const LOCAL_STORAGE_KEY = 'ra_advanced_filters_posts';

const availableFields = [
    { value: 'title', label: 'Title', type: 'text' },
    { value: 'views', label: 'Views', type: 'number' },
    { value: 'published_at', label: 'Published At', type: 'date' },
    { value: 'commentable', label: 'Commentable', type: 'boolean' },
];

export const AdvancedFilterBuilder = () => {
    const { filterValues, setFilters } = useListFilterContext();
    const notify = useNotify();
    const [open, setOpen] = useState(false);

    // Load from localStorage on mount if no URL filters
    useEffect(() => {
        if (!filterValues._advanced) {
            try {
                const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
                if (stored) {
                    const parsed = JSON.parse(stored);
                    if (parsed && parsed.clauses) {
                        setFilters({ ...filterValues, _advanced: parsed }, {}, false);
                    }
                }
            } catch (e) {
                console.error('Failed to parse stored filters', e);
                notify('Failed to load saved filters', { type: 'error' });
            }
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const advancedFilter: AdvancedFilterState = filterValues._advanced || {
        logicalOperator: 'AND',
        clauses: [],
    };

    const handleSave = () => {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(advancedFilter));
            notify('Filters saved successfully', { type: 'success' });
            setOpen(false);
        } catch (e) {
            console.error(e);
            notify('Failed to save filters', { type: 'error' });
        }
    };

    const updateFilter = (newFilter: AdvancedFilterState) => {
        if (newFilter.clauses.length === 0) {
            const { _advanced, ...rest } = filterValues;
            setFilters(rest, {}, false);
        } else {
            setFilters({ ...filterValues, _advanced: newFilter }, {}, false);
        }
    };

    const addClause = () => {
        updateFilter({
            ...advancedFilter,
            clauses: [
                ...advancedFilter.clauses,
                { id: Math.random().toString(36).substr(2, 9), field: 'title', operator: 'contains', value: '' },
            ],
        });
    };

    const updateClause = (id: string, updates: Partial<FilterClause>) => {
        updateFilter({
            ...advancedFilter,
            clauses: advancedFilter.clauses.map(c => (c.id === id ? { ...c, ...updates } : c)),
        });
    };

    const removeClause = (id: string) => {
        updateFilter({
            ...advancedFilter,
            clauses: advancedFilter.clauses.filter(c => c.id !== id),
        });
    };

    const setLogicalOperator = (op: LogicalOperator) => {
        updateFilter({ ...advancedFilter, logicalOperator: op });
    };

    const activeChips = advancedFilter.clauses.map(clause => {
        const fieldDef = availableFields.find(f => f.value === clause.field);
        const label = `${fieldDef?.label || clause.field} ${clause.operator} ${
            clause.operator === 'range' && Array.isArray(clause.value)
                ? `${clause.value[0] || ''} - ${clause.value[1] || ''}`
                : clause.value
        }`;
        return (
            <Chip
                key={clause.id}
                label={label}
                onDelete={() => removeClause(clause.id)}
                sx={{ mr: 1, mb: 1 }}
            />
        );
    });

    return (
        <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', mb: 1 }}>
                <Button variant="outlined" size="small" onClick={() => setOpen(true)} sx={{ mr: 1, mb: 1 }}>
                    Advanced Filters
                </Button>
                {activeChips}
            </Box>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>Advanced Filter Builder</DialogTitle>
                <DialogContent>
                    <Box sx={{ mb: 2, mt: 1 }}>
                        <FormControl size="small">
                            <InputLabel>Combine with</InputLabel>
                            <Select
                                value={advancedFilter.logicalOperator}
                                label="Combine with"
                                onChange={e => setLogicalOperator(e.target.value as LogicalOperator)}
                            >
                                <MenuItem value="AND">AND</MenuItem>
                                <MenuItem value="OR">OR</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    {advancedFilter.clauses.map(clause => {
                        const fieldDef = availableFields.find(f => f.value === clause.field);
                        return (
                            <Stack direction="row" spacing={2} sx={{ mb: 2 }} key={clause.id} alignItems="center">
                                <FormControl size="small" sx={{ minWidth: 120 }}>
                                    <InputLabel>Field</InputLabel>
                                    <Select
                                        value={clause.field}
                                        label="Field"
                                        onChange={e => {
                                            const newField = e.target.value;
                                            const newFieldDef = availableFields.find(f => f.value === newField);
                                            updateClause(clause.id, {
                                                field: newField,
                                                operator: newFieldDef?.type === 'number' || newFieldDef?.type === 'date' ? 'equals' : 'contains',
                                                value: newFieldDef?.type === 'boolean' ? true : ''
                                            });
                                        }}
                                    >
                                        {availableFields.map(f => (
                                            <MenuItem key={f.value} value={f.value}>{f.label}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                <FormControl size="small" sx={{ minWidth: 120 }}>
                                    <InputLabel>Operator</InputLabel>
                                    <Select
                                        value={clause.operator}
                                        label="Operator"
                                        onChange={e => updateClause(clause.id, { operator: e.target.value as Operator, value: '' })}
                                    >
                                        <MenuItem value="equals">Equals</MenuItem>
                                        {fieldDef?.type !== 'boolean' && fieldDef?.type !== 'date' && <MenuItem value="contains">Contains</MenuItem>}
                                        {(fieldDef?.type === 'number' || fieldDef?.type === 'date') && <MenuItem value="range">Range</MenuItem>}
                                    </Select>
                                </FormControl>

                                {clause.operator === 'range' ? (
                                    <>
                                        <TextField
                                            size="small"
                                            type={fieldDef?.type === 'date' ? 'date' : 'number'}
                                            placeholder="Min"
                                            value={Array.isArray(clause.value) ? clause.value[0] : ''}
                                            onChange={e => {
                                                const val = Array.isArray(clause.value) ? [...clause.value] : ['', ''];
                                                val[0] = e.target.value;
                                                updateClause(clause.id, { value: val });
                                            }}
                                            InputLabelProps={fieldDef?.type === 'date' ? { shrink: true } : {}}
                                        />
                                        <TextField
                                            size="small"
                                            type={fieldDef?.type === 'date' ? 'date' : 'number'}
                                            placeholder="Max"
                                            value={Array.isArray(clause.value) ? clause.value[1] : ''}
                                            onChange={e => {
                                                const val = Array.isArray(clause.value) ? [...clause.value] : ['', ''];
                                                val[1] = e.target.value;
                                                updateClause(clause.id, { value: val });
                                            }}
                                            InputLabelProps={fieldDef?.type === 'date' ? { shrink: true } : {}}
                                        />
                                    </>
                                ) : fieldDef?.type === 'boolean' ? (
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Value</InputLabel>
                                        <Select
                                            value={clause.value === true ? 'true' : clause.value === false ? 'false' : ''}
                                            label="Value"
                                            onChange={e => updateClause(clause.id, { value: e.target.value === 'true' })}
                                        >
                                            <MenuItem value="true">True</MenuItem>
                                            <MenuItem value="false">False</MenuItem>
                                        </Select>
                                    </FormControl>
                                ) : (
                                    <TextField
                                        size="small"
                                        type={fieldDef?.type === 'date' ? 'date' : fieldDef?.type === 'number' ? 'number' : 'text'}
                                        placeholder="Value"
                                        value={clause.value || ''}
                                        onChange={e => updateClause(clause.id, { value: e.target.value })}
                                        InputLabelProps={fieldDef?.type === 'date' ? { shrink: true } : {}}
                                    />
                                )}

                                <IconButton color="error" onClick={() => removeClause(clause.id)}>
                                    <DeleteIcon />
                                </IconButton>
                            </Stack>
                        );
                    })}

                    <Button startIcon={<AddIcon />} onClick={addClause}>
                        Add Filter
                    </Button>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Close</Button>
                    <Button onClick={handleSave} color="primary" variant="contained">
                        Save Filter
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};
