import * as React from 'react';
import BookIcon from '@mui/icons-material/Book';
import { Box, Chip, useMediaQuery } from '@mui/material';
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
    useListContext,
    useRecordContext,
    useTranslate,
} from 'react-admin';

import ResetViewsButton from './ResetViewsButton';
import FilterBuilder from './FilterBuilder/index.js';

export const PostIcon = BookIcon;

const FilterChips = () => {
    const { filterValues, setFilters } = useListContext();
    if (!filterValues.filter_complex) return null;

    const handleDelete = () => {
        const newFilters = { ...filterValues };
        delete newFilters.filter_complex;
        setFilters(newFilters, {});
    };

    return (
        <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
            <Chip
                label="Advanced Filter Active"
                onDelete={handleDelete}
                color="primary"
                variant="outlined"
            />
        </Box>
    );
};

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
        <FilterBuilder />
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
        <FilterChips />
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

const postListActions = (
    <TopToolbar>
        <FilterBuilder />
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

const PostListDesktop = () => (
    <List
        filters={postFilter}
        sort={{ field: 'published_at', order: 'DESC' }}
        exporter={exporter}
        actions={postListActions}
    >
        <FilterChips />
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

const PostList = () => {
    const isSmall = useMediaQuery<Theme>(
        theme => theme.breakpoints.down('md'),
        { noSsr: true }
    );
    return isSmall ? <PostListMobile /> : <PostListDesktop />;
};

export default PostList;
