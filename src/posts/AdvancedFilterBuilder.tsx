import * as React from 'react';
import { useState, useEffect } from 'react';
import {
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Stack,
    TextField,
    MenuItem,
    Select,
    Typography,
    Box,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useListContext } from 'react-admin';
import { AdvancedFilterState, FilterClause } from '../applyAdvancedFilters';

const FIELDS = [
    { id: 'title', label: 'Title', type: 'text' },
    { id: 'views', label: 'Views', type: 'number' },
    { id: 'published_at', label: 'Published At', type: 'date' },
    { id: 'status', label: 'Status', type: 'text' },
];

const OPERATORS = [
    { id: 'equals', label: 'Equals' },
    { id: 'contains', label: 'Contains' },
    { id: 'range', label: 'Range' },
];

export const AdvancedFilterBuilder = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const { filterValues, setFilters } = useListContext();
    const [state, setState] = useState<AdvancedFilterState>({
        logic: 'AND',
        clauses: [],
    });

    useEffect(() => {
        if (filterValues._advanced) {
            try {
                const parsed = typeof filterValues._advanced === 'string'
                    ? JSON.parse(filterValues._advanced)
                    : filterValues._advanced;
                setState(parsed);
            } catch (e) {
                console.error('Failed to parse advanced filter', e);
            }
        }
    }, [filterValues._advanced]);

    const addClause = () => {
        setState(s => ({
            ...s,
            clauses: [...s.clauses, { field: 'title', operator: 'contains', value: '' }],
        }));
    };

    const removeClause = (index: number) => {
        setState(s => ({
            ...s,
            clauses: s.clauses.filter((_, i) => i !== index),
        }));
    };

    const updateClause = (index: number, updates: Partial<FilterClause>) => {
        setState(s => ({
            ...s,
            clauses: s.clauses.map((c, i) => (i === index ? { ...c, ...updates } : c)),
        }));
    };

    const handleApply = () => {
        setFilters({ ...filterValues, _advanced: state }, undefined);
        onClose();
    };

    const [savedFilters, setSavedFilters] = useState<Record<string, AdvancedFilterState>>({});
    const [filterName, setFilterName] = useState('');

    useEffect(() => {
        const saved = localStorage.getItem('posts_advanced_filters');
        if (saved) {
            setSavedFilters(JSON.parse(saved));
        }
    }, []);

    const handleSave = () => {
        if (!filterName) return;
        const newSaved = { ...savedFilters, [filterName]: state };
        setSavedFilters(newSaved);
        localStorage.setItem('posts_advanced_filters', JSON.stringify(newSaved));
        setFilterName('');
    };

    const handleLoad = (name: string) => {
        setState(savedFilters[name]);
    };

    const handleDeleteSaved = (name: string) => {
        const { [name]: _, ...rest } = savedFilters;
        setSavedFilters(rest);
        localStorage.setItem('posts_advanced_filters', JSON.stringify(rest));
    };

    const handleClear = () => {
        const { _advanced, ...rest } = filterValues;
        setFilters(rest, undefined);
        setState({ logic: 'AND', clauses: [] });
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>Advanced Filter Builder</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    {Object.keys(savedFilters).length > 0 && (
                        <Box>
                            <Typography variant="subtitle2">Saved Filters:</Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
                                {Object.keys(savedFilters).map(name => (
                                    <Chip
                                        key={name}
                                        label={name}
                                        onClick={() => handleLoad(name)}
                                        onDelete={() => handleDeleteSaved(name)}
                                        size="small"
                                    />
                                ))}
                            </Stack>
                        </Box>
                    )}

                    <Stack direction="row" alignItems="center" spacing={2}>
                        <Typography>Match</Typography>
                        <Select
                            size="small"
                            value={state.logic}
                            onChange={e => setState(s => ({ ...s, logic: e.target.value as any }))}
                        >
                            <MenuItem value="AND">All</MenuItem>
                            <MenuItem value="OR">Any</MenuItem>
                        </Select>
                        <Typography>of the following:</Typography>
                    </Stack>

                    {state.clauses.map((clause, index) => (
                        <Stack key={index} direction="row" spacing={1} alignItems="center">
                            <Select
                                size="small"
                                value={clause.field}
                                onChange={e => updateClause(index, { field: e.target.value })}
                            >
                                {FIELDS.map(f => (
                                    <MenuItem key={f.id} value={f.id}>{f.label}</MenuItem>
                                ))}
                            </Select>

                            <Select
                                size="small"
                                value={clause.operator}
                                onChange={e => updateClause(index, { operator: e.target.value as any })}
                            >
                                {OPERATORS.map(o => (
                                    <MenuItem key={o.id} value={o.id}>{o.label}</MenuItem>
                                ))}
                            </Select>

                            <TextField
                                size="small"
                                value={clause.value}
                                onChange={e => updateClause(index, { value: e.target.value })}
                                sx={{ flexGrow: 1 }}
                            />

                            <IconButton onClick={() => removeClause(index)} color="error">
                                <DeleteIcon />
                            </IconButton>
                        </Stack>
                    ))}

                    <Button startIcon={<AddIcon />} onClick={addClause}>
                        Add Filter
                    </Button>
                </Stack>
            </DialogContent>
            <DialogActions>
                <TextField
                    size="small"
                    placeholder="Filter name"
                    value={filterName}
                    onChange={e => setFilterName(e.target.value)}
                    sx={{ mr: 'auto', ml: 2, width: 200 }}
                />
                <Button onClick={handleSave} disabled={!filterName || state.clauses.length === 0}>
                    Save Filter
                </Button>
                <Button onClick={handleClear}>Clear All</Button>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleApply} variant="contained" color="primary">
                    Apply Filters
                </Button>
            </DialogActions>
        </Dialog>
    );
};
