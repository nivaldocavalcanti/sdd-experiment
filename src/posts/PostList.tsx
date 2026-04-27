import * as React from 'react';
import BookIcon from '@mui/icons-material/Book';
import FilterListIcon from '@mui/icons-material/FilterList';
import { Box, Button, Chip, useMediaQuery } from '@mui/material';
import { Theme } from '@mui/material/styles';
import lodashGet from 'lodash/get.js';
import jsonExport from 'jsonexport/dist';
import {
    BooleanField,
    BulkDeleteButton,
    BulkExportButton,
    ChipField,
    ColumnsButton,
    CreateButton,
    DataTable,
    DateField,
    downloadCSV,
    EditButton,
    ExportButton,
    FilterButton,
    List,
    InfiniteList,
    ReferenceArrayField,
    ReferenceManyCount,
    SearchInput,
    ShowButton,
    SimpleList,
    SingleFieldList,
    TextInput,
    TopToolbar,
    useRecordContext,
    useTranslate,
} from 'react-admin';

import ResetViewsButton from './ResetViewsButton';
import { FilterBuilder } from './FilterBuilder';
import { useAdvancedFilter } from './useAdvancedFilter';

export const PostIcon = BookIcon;

const QuickFilter = ({
    label,
}: {
    label: string;
    source?: string;
    defaultValue?: any;
}) => {
    const translate = useTranslate();
    return <Chip sx={{ marginBottom: 1 }} label={translate(label)} />;
};

const postFilter = [
    <SearchInput source="q" alwaysOn />,
    <TextInput source="title" defaultValue="Qui tempore rerum et voluptates" />,
    <QuickFilter
        label="resources.posts.fields.commentable"
        source="commentable"
        defaultValue
    />,
];

const exporter = posts => {
    const data = posts.map(post => ({
        ...post,
        backlinks: lodashGet(post, 'backlinks', []).map(
            backlink => backlink.url
        ),
    }));
    return jsonExport(data, (err, csv) => downloadCSV(csv, 'posts'));
};

const postListMobileActions = (
    <TopToolbar>
        <FilterButton />
        <CreateButton />
        <ExportButton />
    </TopToolbar>
);

const PostListMobile = () => (
    <InfiniteList
        filters={postFilter}
        sort={{ field: 'published_at', order: 'DESC' }}
        exporter={exporter}
        actions={postListMobileActions}
    >
        <SimpleList
            primaryText={record => record.title}
            secondaryText={record => `${record.views} views`}
            tertiaryText={record =>
                new Date(record.published_at).toLocaleDateString()
            }
        />
    </InfiniteList>
);

const postListBulkActions = (
    <>
        <ResetViewsButton />
        <BulkDeleteButton />
        <BulkExportButton />
    </>
);

const AdvancedFilterButton = ({ onClick }: { onClick: () => void }) => {
    const translate = useTranslate();
    return (
        <Button
            startIcon={<FilterListIcon />}
            onClick={onClick}
            size="small"
            color="primary"
        >
            {translate('advanced_filter.toggle_button', { defaultValue: 'Advanced Filter' })}
        </Button>
    );
};

const postListActions = ({ toggleFilter }: { toggleFilter: () => void }) => (
    <TopToolbar>
        <AdvancedFilterButton onClick={toggleFilter} />
        <FilterButton />
        <ColumnsButton />
        <CreateButton />
        <ExportButton />
    </TopToolbar>
);

const rowClick = (_id, _resource, record) => {
    if (record.commentable) {
        return 'edit';
    }

    return 'show';
};

const PostPanel = () => {
    const record = useRecordContext();
    return <div dangerouslySetInnerHTML={{ __html: record?.body }} />;
};

const tagSort = { field: 'name.en', order: 'ASC' } as const;

const ActiveFilterChips = () => {
    const { advancedFilter, clearFilter, removeClause } = useAdvancedFilter();
    const translate = useTranslate();

    if (!advancedFilter.clauses.length) return null;

    return (
        <Box sx={{ mb: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
                label={`${translate('advanced_filter.active_label', { defaultValue: 'Advanced Filters' })}: ${advancedFilter.logic}`}
                onDelete={clearFilter}
                color="primary"
                variant="outlined"
            />
            {advancedFilter.clauses.map((clause) => (
                <Chip
                    key={clause.id}
                    size="small"
                    label={`${translate('resources.posts.fields.' + clause.field, { defaultValue: clause.field })} ${translate('advanced_filter.operators.' + clause.operator, { defaultValue: clause.operator })} ${clause.value}`}
                    onDelete={() => removeClause(clause.id)}
                />
            ))}
        </Box>
    );
};

const PostListFilterManager = ({ showBuilder, setShowBuilder }: { showBuilder: boolean, setShowBuilder: (show: boolean) => void }) => {
    const { advancedFilter, updateFilter, clearFilter } = useAdvancedFilter();

    const handleUpdateFilter = (newState) => {
        updateFilter(newState);
        if (newState.clauses.length === 0) {
            setShowBuilder(false);
        }
    };

    return (
        <>
            {showBuilder && (
                <FilterBuilder
                    state={advancedFilter}
                    onChange={handleUpdateFilter}
                    onClear={() => {
                        clearFilter();
                        setShowBuilder(false);
                    }}
                />
            )}
            <ActiveFilterChips />
        </>
    );
};

const PostListDesktopContent = () => {
    const [showBuilder, setShowBuilder] = React.useState(false);

    return (
        <List
            filters={postFilter}
            sort={{ field: 'published_at', order: 'DESC' }}
            exporter={exporter}
            actions={postListActions({ toggleFilter: () => setShowBuilder(!showBuilder) })}
        >
            <PostListFilterManager showBuilder={showBuilder} setShowBuilder={setShowBuilder} />
            <DataTable
                bulkActionButtons={postListBulkActions}
                rowClick={rowClick}
                expand={PostPanel}
                hiddenColumns={['average_note']}
                sx={{
                    '& .hiddenOnSmallScreens': {
                        display: {
                            xs: 'none',
                            lg: 'table-cell',
                        },
                    },
                }}
            >
                <DataTable.Col source="id" />
                <DataTable.Col
                    source="title"
                    sx={{
                        maxWidth: '16em',
                        '&.MuiTableCell-body': {
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        },
                    }}
                />
                <DataTable.Col
                    source="published_at"
                    sortByOrder="DESC"
                    sx={{ '&.MuiTableCell-body': { fontStyle: 'italic' } }}
                    field={DateField}
                />
                <DataTable.Col
                    label="resources.posts.fields.nb_comments"
                    align="right"
                >
                    <ReferenceManyCount
                        reference="comments"
                        target="post_id"
                        link
                    />
                </DataTable.Col>
                <DataTable.Col
                    source="commentable"
                    label="resources.posts.fields.commentable_short"
                    disableSort
                    field={BooleanField}
                />
                <DataTable.NumberCol source="views" sortByOrder="DESC" />
                <DataTable.Col
                    label="Tags"
                    source="tags.name"
                    className="hiddenOnSmallScreens"
                    sx={{ minWidth: '9em' }}
                >
                    <ReferenceArrayField
                        source="tags"
                        reference="tags"
                        sort={tagSort}
                    >
                        <SingleFieldList>
                            <ChipField clickable source="name.en" size="small" />
                        </SingleFieldList>
                    </ReferenceArrayField>
                </DataTable.Col>
                <DataTable.NumberCol
                    source="average_note"
                    className="hiddenOnSmallScreens"
                />
                <DataTable.Col sx={{ textAlign: 'center' }}>
                    <EditButton />
                    <ShowButton />
                </DataTable.Col>
            </DataTable>
        </List>
    );
}

const PostListDesktop = () => <PostListDesktopContent />;

const PostList = () => {
    const isSmall = useMediaQuery<Theme>(
        theme => theme.breakpoints.down('md'),
        { noSsr: true }
    );
    return isSmall ? <PostListMobile /> : <PostListDesktop />;
};

export default PostList;
