import * as React from 'react';
import { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    TextField,
    IconButton,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Chip,
    Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import SaveIcon from '@mui/icons-material/Save';
import { FilterGroup, FilterClause, LogicalOperator } from './advancedFilterUtils';

const FIELDS = [
    { id: 'title', name: 'Title', type: 'text' },
    { id: 'views', name: 'Views', type: 'number' },
    { id: 'average_note', name: 'Average Note', type: 'number' },
    { id: 'published_at', name: 'Published At', type: 'date' },
    { id: 'commentable', name: 'Commentable', type: 'boolean' },
    { id: 'category', name: 'Category', type: 'text' },
];

const OPERATORS = [
    { id: 'equals', name: 'Equals' },
    { id: 'not_equals', name: 'Not Equals' },
    { id: 'contains', name: 'Contains' },
    { id: 'range', name: 'Range' },
];

interface AdvancedFilterBuilderProps {
    open: boolean;
    onClose: () => void;
    initialFilter: FilterGroup;
    onApply: (filter: FilterGroup) => void;
    onSave: (name: string, filter: FilterGroup) => void;
    savedFilters: Record<string, FilterGroup>;
}

export const AdvancedFilterBuilder = ({
    open,
    onClose,
    initialFilter,
    onApply,
    onSave,
    savedFilters,
}: AdvancedFilterBuilderProps) => {
    const [filter, setFilter] = useState<FilterGroup>(initialFilter);
    const [saveDialogOpen, setSaveDialogOpen] = useState(false);
    const [filterName, setFilterName] = useState('');

    const handleAddClause = (parentId: string) => {
        const newClause: FilterClause = {
            id: crypto.randomUUID(),
            field: 'title',
            operator: 'contains',
            value: '',
        };

        const updateChildren = (group: FilterGroup): FilterGroup => {
            if (group.id === parentId) {
                return { ...group, children: [...group.children, newClause] };
            }
            return {
                ...group,
                children: group.children.map(child =>
                    'children' in child ? updateChildren(child) : child
                ),
            };
        };

        setFilter(updateChildren(filter));
    };

    const handleAddGroup = (parentId: string) => {
        const newGroup: FilterGroup = {
            id: crypto.randomUUID(),
            operator: 'AND',
            children: [],
        };

        const updateChildren = (group: FilterGroup): FilterGroup => {
            if (group.id === parentId) {
                return { ...group, children: [...group.children, newGroup] };
            }
            return {
                ...group,
                children: group.children.map(child =>
                    'children' in child ? updateChildren(child) : child
                ),
            };
        };

        setFilter(updateChildren(filter));
    };

    const handleRemove = (id: string) => {
        const removeChild = (group: FilterGroup): FilterGroup => {
            return {
                ...group,
                children: group.children
                    .filter(child => child.id !== id)
                    .map(child =>
                        'children' in child ? removeChild(child) : child
                    ),
            };
        };
        setFilter(removeChild(filter));
    };

    const handleUpdateClause = (id: string, updates: Partial<FilterClause>) => {
        const updateChild = (group: FilterGroup): FilterGroup => {
            return {
                ...group,
                children: group.children.map(child => {
                    if (child.id === id && !('children' in child)) {
                        return { ...child, ...updates } as FilterClause;
                    }
                    return 'children' in child ? updateChild(child) : child;
                }),
            };
        };
        setFilter(updateChild(filter));
    };

    const handleUpdateGroupOperator = (id: string, operator: LogicalOperator) => {
        const updateGroup = (group: FilterGroup): FilterGroup => {
            if (group.id === id) {
                return { ...group, operator };
            }
            return {
                ...group,
                children: group.children.map(child =>
                    'children' in child ? updateGroup(child) : child
                ),
            };
        };
        setFilter(updateGroup(filter));
    };

    const renderClause = (clause: FilterClause) => (
        <Stack direction="row" spacing={2} key={clause.id} alignItems="center" sx={{ mb: 1 }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Field</InputLabel>
                <Select
                    value={clause.field}
                    label="Field"
                    onChange={e => handleUpdateClause(clause.id, { field: e.target.value })}
                >
                    {FIELDS.map(f => (
                        <MenuItem key={f.id} value={f.id}>{f.name}</MenuItem>
                    ))}
                </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Operator</InputLabel>
                <Select
                    value={clause.operator}
                    label="Operator"
                    onChange={e => handleUpdateClause(clause.id, { operator: e.target.value as any })}
                >
                    {OPERATORS.map(o => (
                        <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                    ))}
                </Select>
            </FormControl>

            {clause.operator === 'range' ? (
                <Stack direction="row" spacing={1}>
                    <TextField
                        size="small"
                        label="From"
                        value={clause.value?.[0] || ''}
                        onChange={e => {
                            const val = [...(clause.value || ['', ''])];
                            val[0] = e.target.value;
                            handleUpdateClause(clause.id, { value: val });
                        }}
                    />
                    <TextField
                        size="small"
                        label="To"
                        value={clause.value?.[1] || ''}
                        onChange={e => {
                            const val = [...(clause.value || ['', ''])];
                            val[1] = e.target.value;
                            handleUpdateClause(clause.id, { value: val });
                        }}
                    />
                </Stack>
            ) : (
                <TextField
                    size="small"
                    label="Value"
                    value={clause.value}
                    onChange={e => handleUpdateClause(clause.id, { value: e.target.value })}
                />
            )}

            <IconButton size="small" onClick={() => handleRemove(clause.id)}>
                <DeleteIcon fontSize="small" />
            </IconButton>
        </Stack>
    );

    const renderGroup = (group: FilterGroup, depth = 0) => (
        <Box
            key={group.id}
            sx={{
                pl: depth * 2,
                borderLeft: depth > 0 ? '2px solid #ccc' : 'none',
                ml: depth > 0 ? 2 : 0,
                mt: 1,
                mb: 1,
            }}
        >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <ToggleButtonGroup
                    size="small"
                    value={group.operator}
                    exclusive
                    onChange={(_, val) => val && handleUpdateGroupOperator(group.id, val)}
                >
                    <ToggleButton value="AND">AND</ToggleButton>
                    <ToggleButton value="OR">OR</ToggleButton>
                </ToggleButtonGroup>
                
                <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => handleAddClause(group.id)}
                >
                    Clause
                </Button>
                <Button
                    size="small"
                    startIcon={<AccountTreeIcon />}
                    onClick={() => handleAddGroup(group.id)}
                >
                    Group
                </Button>
                {depth > 0 && (
                    <IconButton size="small" onClick={() => handleRemove(group.id)}>
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                )}
            </Stack>

            <Box sx={{ pl: 2 }}>
                {group.children.map(child =>
                    'children' in child ? renderGroup(child, depth + 1) : renderClause(child)
                )}
            </Box>
        </Box>
    );

    return (
        <>
            <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
                <DialogTitle>Advanced Filter Builder</DialogTitle>
                <DialogContent dividers>
                    <Typography variant="subtitle2" gutterBottom>
                        Saved Filters:
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                        {Object.keys(savedFilters).map(name => (
                            <Chip
                                key={name}
                                label={name}
                                onClick={() => setFilter(savedFilters[name])}
                                sx={{ mr: 1, mb: 1 }}
                            />
                        ))}
                        {Object.keys(savedFilters).length === 0 && (
                            <Typography variant="body2" color="textSecondary">
                                No saved filters yet.
                            </Typography>
                        )}
                    </Box>
                    <Divider sx={{ mb: 2 }} />
                    {renderGroup(filter)}
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button
                        startIcon={<SaveIcon />}
                        onClick={() => setSaveDialogOpen(true)}
                    >
                        Save
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => {
                            onApply(filter);
                            onClose();
                        }}
                    >
                        Apply
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={saveDialogOpen} onClose={() => setSaveDialogOpen(false)}>
                <DialogTitle>Save Filter</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Filter Name"
                        fullWidth
                        value={filterName}
                        onChange={e => setFilterName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={() => {
                            onSave(filterName, filter);
                            setSaveDialogOpen(false);
                            setFilterName('');
                        }}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};
