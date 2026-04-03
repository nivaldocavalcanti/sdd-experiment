import * as React from 'react';
import { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Divider,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslate, useListContext } from 'react-admin';
import FilterGroupComponent from './FilterGroup';
import SavedFilterList from './SavedFilterList';
import { FilterConfiguration, FilterGroup } from './types';
import { encodeFilter } from './utils';
import { useFilterPersistence } from './useFilterPersistence';

const FilterBuilder = () => {
    const translate = useTranslate();
    const { filterValues, setFilters } = useListContext();
    const [open, setOpen] = useState(false);
    const [saveDialogOpen, setSaveDialogOpen] = useState(false);
    const [filterName, setFilterName] = useState('');

    const initialRoot: FilterGroup = {
        id: 'root',
        logic: 'AND',
        children: [],
    };

    const [config, setConfig] = useState<FilterConfiguration>({
        root: initialRoot,
    });

    const [savedFilters, setSavedFilters] = useState<FilterConfiguration[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem('named_advanced_filters');
        if (stored) {
            try {
                setSavedFilters(JSON.parse(stored));
            } catch (e) {}
        }
    }, []);

    useFilterPersistence(setConfig);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const handleApply = () => {
        const encoded = encodeFilter(config);
        setFilters({ ...filterValues, filter_complex: encoded }, {});
        handleClose();
    };

    const handleReset = () => {
        setConfig({ root: initialRoot });
        const newFilters = { ...filterValues };
        delete newFilters.filter_complex;
        setFilters(newFilters, {});
    };

    const handleOpenSaveDialog = () => setSaveDialogOpen(true);
    const handleCloseSaveDialog = () => setSaveDialogOpen(false);

    const handleSaveFilter = () => {
        const newSavedFilters = [
            ...savedFilters,
            { ...config, name: filterName },
        ];
        setSavedFilters(newSavedFilters);
        localStorage.setItem(
            'named_advanced_filters',
            JSON.stringify(newSavedFilters)
        );
        setFilterName('');
        handleCloseSaveDialog();
    };

    const handleDeleteSavedFilter = (index: number) => {
        const newSavedFilters = [...savedFilters];
        newSavedFilters.splice(index, 1);
        setSavedFilters(newSavedFilters);
        localStorage.setItem(
            'named_advanced_filters',
            JSON.stringify(newSavedFilters)
        );
    };

    const handleSelectSavedFilter = (filter: FilterConfiguration) => {
        setConfig(filter);
    };

    return (
        <React.Fragment>
            <Button
                onClick={handleOpen}
                variant="text"
                size="small"
                color="primary"
                startIcon={<TuneIcon />}
                sx={{
                    p: '4px 5px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    lineHeight: 1.5,
                    minWidth: 0,
                }}
            >
                {translate('filter_builder.title')}
            </Button>

            <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
                <DialogTitle>{translate('filter_builder.title')}</DialogTitle>
                <DialogContent>
                    <Box mt={1} display="flex" gap={2}>
                        <Box flex={1}>
                            <FilterGroupComponent
                                isRoot
                                group={config.root}
                                onChange={root =>
                                    setConfig({ ...config, root })
                                }
                            />
                        </Box>
                        <Box sx={{ minWidth: 200 }}>
                            <SavedFilterList
                                filters={savedFilters}
                                onSelect={handleSelectSavedFilter}
                                onDelete={handleDeleteSavedFilter}
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleOpenSaveDialog}>
                        {translate('filter_builder.save')}
                    </Button>
                    <Button onClick={handleReset}>
                        {translate('ra.action.clear_array_input')}
                    </Button>
                    <Button onClick={handleClose}>
                        {translate('ra.action.cancel')}
                    </Button>
                    <Button
                        onClick={handleApply}
                        color="primary"
                        variant="contained"
                    >
                        {translate('filter_builder.apply')}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={saveDialogOpen} onClose={handleCloseSaveDialog}>
                <DialogTitle>{translate('filter_builder.save')}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Filter Name"
                        fullWidth
                        variant="standard"
                        value={filterName}
                        onChange={e => setFilterName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseSaveDialog}>
                        {translate('ra.action.cancel')}
                    </Button>
                    <Button onClick={handleSaveFilter} color="primary">
                        {translate('ra.action.save')}
                    </Button>
                </DialogActions>
            </Dialog>
        </React.Fragment>
    );
};

export default FilterBuilder;
