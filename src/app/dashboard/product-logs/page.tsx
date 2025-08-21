"use client";

import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { fetchProductLogs } from 'src/redux/actions/ProductActions';
import { DataGrid, GridToolbarContainer, GridToolbarColumnsButton, GridToolbarFilterButton, GridToolbarQuickFilter } from '@mui/x-data-grid';
import { DashboardContent } from 'src/layouts/dashboard';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Box, Card, Button, TableCell, TableRow, TableHead, Select, MenuItem, Tooltip } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import AccessDenied from 'src/components/AccessDenied';
import { Collapse, IconButton, Table, TableBody } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useMemo } from 'react';

// Helper to flatten and sort logs for display
function prepareLogRows(logGroups: any[][]) {
    // Each group is an array of versions for a product/change set
    // Sort each group by updatedAt DESC (latest first)
    return logGroups
        .map((group) =>
            [...group].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        )
        .sort((a, b) => new Date(b[0].updatedAt).getTime() - new Date(a[0].updatedAt).getTime());
}

function arraysEqual(a: any[], b: any[]): boolean {
    if (a === b) return true;
    if (!Array.isArray(a) || !Array.isArray(b)) return false;
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
        if (typeof a[i] === 'object' && typeof b[i] === 'object') {
            if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) return false;
        } else {
            if (a[i] !== b[i]) return false;
        }
    }
    return true;
}

function renderValue(val: any, compareVal: any = undefined) {
    if (val == null) return '';
    if (Array.isArray(val)) {
        if (val.length === 0) return '[]';
        if (typeof val[0] === 'object' && val[0] !== null) {
            // Array of objects: render as a nested table, highlight changed fields
            const beforeArr = Array.isArray(compareVal) ? compareVal : [];
            return (
                <Table size="small" sx={{ minWidth: 180, background: 'background.paper', borderRadius: 1, mb: 1 }}>
                    <TableHead>
                        <TableRow>
                            {Object.keys(val[0]).map((k) => (
                                <TableCell key={k} sx={{ fontWeight: 'bold', p: 1 }}>{k}</TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {val.map((obj, idx) => (
                            <TableRow key={idx}>
                                {Object.entries(obj).map(([k, v], i) => {
                                    // Compare with beforeArr if possible
                                    let changed = false;
                                    if (beforeArr[idx] && beforeArr[idx][k] !== undefined) {
                                        if (typeof v === 'object' && typeof beforeArr[idx][k] === 'object') {
                                            changed = JSON.stringify(v) !== JSON.stringify(beforeArr[idx][k]);
                                        } else {
                                            changed = v !== beforeArr[idx][k];
                                        }
                                    }
                                    return (
                                        <TableCell key={i} sx={{ p: 1, bgcolor: changed ? 'warning.light' : undefined }}>
                                            {String(v)}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            );
        }
        // Array of primitives
        if (Array.isArray(compareVal)) {
            // Only highlight if value is actually different
            const highlight = !arraysEqual(val, compareVal);
            return val.map((v, i) => {
                const changed = compareVal[i] !== undefined && compareVal[i] !== v;
                return (
                    <span key={i} style={{ background: highlight && changed ? '#fff59d' : undefined, padding: '0 2px' }}>{String(v)}{i < val.length - 1 ? ', ' : ''}</span>
                );
            });
        }
        return val.join(', ');
    }
    if (typeof val === 'object') {
        return JSON.stringify(val);
    }
    return String(val);
}

function ChangesCell({ changes }: { changes: any }) {
    if (!changes) return null;
    return (
        <Table size="small" sx={{ minWidth: 240, background: 'background.paper', borderRadius: 1 }}>
            <TableHead>
                <TableRow>
                    <TableCell sx={{ fontWeight: 'bold', p: 1 }}>Field</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', p: 1 }}>Before</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', p: 1 }}>After</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {Object.entries(changes).map(([key, val]: any) => (
                    <TableRow key={key}>
                        <TableCell sx={{ p: 1 }}>{key}</TableCell>
                        <TableCell sx={{ p: 1, color: val.before !== val.after ? 'error.main' : 'text.secondary' }}>{renderValue(val.before, val.after)}</TableCell>
                        <TableCell sx={{ p: 1, color: val.before !== val.after ? 'success.main' : 'text.secondary' }}>{renderValue(val.after, val.before)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

function ExpandableLogRow({ group, columns }: { group: any[]; columns: any[] }) {
    const [open, setOpen] = useState(false);
    const latest = group[0];
    const previous = group.slice(1);
    return (
        <>
            <TableRow hover>
                <TableCell padding="checkbox">
                    {previous.length > 0 && (
                        <IconButton size="small" onClick={() => setOpen((o) => !o)}>
                            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                        </IconButton>
                    )}
                </TableCell>
                <TableCell>{latest.version}</TableCell>
                <TableCell>{latest.user.name}</TableCell>
                <TableCell>{new Date(latest.updatedAt).toLocaleString()}</TableCell>
                <TableCell><ChangesCell changes={latest.changes} /></TableCell>
                <TableCell>{`Product updated by ${latest.user.name}`}</TableCell>
            </TableRow>
            {previous.length > 0 && (
                <TableRow>
                    <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={columns.length + 1}>
                        <Collapse in={open} timeout="auto" unmountOnExit>
                            <Box margin={1}>
                                <Table size="small">
                                    <TableBody>
                                        {previous.map((log, idx) => (
                                            <TableRow key={log.updatedAt + '-' + log.version}>
                                                <TableCell />
                                                <TableCell>{log.version}</TableCell>
                                                <TableCell>{log.user.name}</TableCell>
                                                <TableCell>{new Date(log.updatedAt).toLocaleString()}</TableCell>
                                                <TableCell><ChangesCell changes={log.changes} /></TableCell>
                                                <TableCell>{`Product Updated By ${log.user.name}`}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Box>
                        </Collapse>
                    </TableCell>
                </TableRow>
            )}
        </>
    );
}

const columns = [
    { field: 'version', label: 'Version' },
    { field: 'productId', label: 'Product ID' },
    { field: 'itemCode', label: 'Item Code' },
    { field: 'user', label: 'User' },
    { field: 'updatedAt', label: 'Updated At' },
    { field: 'changes', label: 'Changes' },
    { field: 'summary', label: 'Summary' },
];

type ProductLogsToolbarProps = {
    onExport: () => void;
    search: string;
    setSearch: (value: string) => void;
};

// function ProductLogsToolbar({ onExport, search, setSearch }: ProductLogsToolbarProps) {
//     return (
//         <GridToolbarContainer>
//             <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
//                 <GridToolbarColumnsButton />
//                 <GridToolbarFilterButton />
//                 <GridToolbarQuickFilter value={search} onChange={e => setSearch(e.target.value)} />
//                 <Button size="small" startIcon={<Iconify icon="solar:download-bold" />} onClick={onExport}>
//                     Export
//                 </Button>
//             </Box>
//         </GridToolbarContainer>
//     );
// }

export default function ProductLogsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const [search, setSearch] = useState('');
    const logsState = useSelector((state: RootState) => state.productLogs) as { logs: any; loading: boolean };
    const logsRaw = logsState?.logs || [];
    const loading = logsState?.loading || false;
    const userLogin = useSelector((state: any) => state.userLogin);
    const { userInfo } = userLogin;

    // Determine if logs is array of arrays (grouped) or flat array
    const isGrouped = Array.isArray(logsRaw) && logsRaw.length > 0 && Array.isArray(logsRaw[0]);
    // For grouped logs, sort each group by version descending (latest first)
    const groupedLogs = isGrouped
        ? logsRaw.map((group: any[]) =>
            [...group].sort((a, b) => (b.version ?? 0) - (a.version ?? 0))
        )
        : [];
    // For flat logs, just use as is
    const flatLogs = !isGrouped ? logsRaw : [];

    // State for dropdown selection per group (index: selected version index)
    const [selectedVersionIdx, setSelectedVersionIdx] = useState<{ [groupIdx: number]: number }>({});

    useEffect(() => {
        dispatch(fetchProductLogs());
    }, [dispatch]);

    // Prepare and filter logs
    const filteredGroups = useMemo(() => {
        if (!isGrouped) return [];
        if (!search) return groupedLogs;
        const s = search.toLowerCase();
        return groupedLogs.filter((group) => {
            return group.some((log) =>
                (log.user?.name && log.user.name.toLowerCase().includes(s)) ||
                (log.updatedBy && log.updatedBy.toLowerCase().includes(s)) ||
                (log.summary && log.summary.toLowerCase().includes(s)) ||
                Object.entries(log.changes || {}).some(
                    ([key, val]: any) =>
                        key.toLowerCase().includes(s) ||
                        (val.before && val.before.toString().toLowerCase().includes(s)) ||
                        (val.after && val.after.toString().toLowerCase().includes(s))
                )
            );
        });
    }, [groupedLogs, search, isGrouped]);

    const filteredFlatLogs = useMemo(() => {
        if (isGrouped) return [];
        if (!search) return flatLogs;
        const s = search.toLowerCase();
        return flatLogs.filter((log: any) =>
            (log.user?.name && log.user.name.toLowerCase().includes(s)) ||
            (log.updatedBy && log.updatedBy.toLowerCase().includes(s)) ||
            (log.summary && log.summary.toLowerCase().includes(s)) ||
            Object.entries(log.changes || {}).some(
                ([key, val]: any) =>
                    key.toLowerCase().includes(s) ||
                    (val.before && val.before.toString().toLowerCase().includes(s)) ||
                    (val.after && val.after.toString().toLowerCase().includes(s))
            )
        );
    }, [flatLogs, search, isGrouped]);

    if (!userInfo?.permissions?.products?.view) return <AccessDenied />;

    return (

        <>
            {
                userInfo?.role === 'suadmin' ? <>
                    <DashboardContent>
                        <CustomBreadcrumbs
                            heading="Product Logs"
                            links={[
                                { name: 'Dashboard', href: '/dashboard' },
                                { name: 'Product Logs' },
                            ]}
                            sx={{ mb: { xs: 3, md: 5 } }}
                        />
                        <Card sx={{ minHeight: 640 }}>
                            <Box sx={{ minHeight: 600, width: '100%', overflowX: 'auto', overflowY: 'auto' }}>
                                <Table size="medium" sx={{ minWidth: 1200 }}>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: 'action.hover' }}>
                                            {columns.map((col) => (
                                                <TableCell key={col.field} sx={{ fontWeight: 'bold' }}>{col.label}</TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {/* Grouped logs with dropdown */}
                                        {isGrouped && filteredGroups.map((group: any[], groupIdx: number) => {
                                            const selectedIdx = selectedVersionIdx[groupIdx] ?? 0;
                                            const selectedLog = group[selectedIdx] || group[0];
                                            return (
                                                <TableRow
                                                    key={group[0]?.updatedAt + '-' + group[0]?.version + '-' + groupIdx}
                                                    sx={{ backgroundColor: groupIdx % 2 === 0 ? 'background.default' : 'action.hover' }}
                                                >
                                                    <TableCell sx={{ p: 1 }}>
                                                        {group.length > 1 ? (
                                                            <Select
                                                                size="small"
                                                                value={selectedIdx}
                                                                onChange={e => setSelectedVersionIdx(prev => ({ ...prev, [groupIdx]: Number(e.target.value) }))}
                                                                sx={{ minWidth: 80, bgcolor: 'background.paper', borderRadius: 1, fontWeight: 'bold', border: '1px solid', borderColor: 'divider' }}
                                                            >
                                                                {group.map((log: any, idx: number) => (
                                                                    <MenuItem key={log.version ?? idx} value={idx} sx={{ fontWeight: idx === selectedIdx ? 'bold' : 'normal' }}>
                                                                        Version {log.version ?? ''}
                                                                    </MenuItem>
                                                                ))}
                                                            </Select>
                                                        ) : (
                                                            selectedLog.version ?? ''
                                                        )}
                                                    </TableCell>
                                                    <TableCell sx={{ p: 1, fontFamily: 'monospace' }}>{selectedLog.productId ?? ''}</TableCell>
                                                    <TableCell sx={{ p: 1, fontFamily: 'monospace', maxWidth: 120, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        <Tooltip title={selectedLog.itemCode ?? ''} arrow>
                                                            <span>{selectedLog.itemCode ?? ''}</span>
                                                        </Tooltip>
                                                    </TableCell>
                                                    <TableCell sx={{ p: 1 }}>{selectedLog.user?.name || selectedLog.updatedBy || 'Unknown'}</TableCell>
                                                    <TableCell sx={{ p: 1 }}>{selectedLog.updatedAt ? new Date(selectedLog.updatedAt).toLocaleString() : ''}</TableCell>
                                                    <TableCell sx={{ p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}><ChangesCell changes={selectedLog.changes || {}} /></TableCell>
                                                    <TableCell sx={{ p: 1, maxWidth: 220, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        <Tooltip title={selectedLog.user?.name ? `Product updated by ${selectedLog.user.name}` : selectedLog.summary || ''} arrow>
                                                            <span>{selectedLog.user?.name ? `Product updated by ${selectedLog.user.name}` : selectedLog.summary || ''}</span>
                                                        </Tooltip>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                        {/* Flat logs */}
                                        {!isGrouped && filteredFlatLogs.map((log: any, idx: number) => (
                                            <TableRow
                                                key={(log.updatedAt || idx) + '-' + (log.version || idx)}
                                                sx={{ backgroundColor: idx % 2 === 0 ? 'background.default' : 'action.hover' }}
                                            >
                                                <TableCell sx={{ p: 1 }}>{log.version ?? ''}</TableCell>
                                                <TableCell sx={{ p: 1, fontFamily: 'monospace' }}>{log.productId ?? ''}</TableCell>
                                                <TableCell sx={{ p: 1, fontFamily: 'monospace', maxWidth: 120, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    <Tooltip title={log.itemCode ?? ''} arrow>
                                                        <span>{log.itemCode ?? ''}</span>
                                                    </Tooltip>
                                                </TableCell>
                                                <TableCell sx={{ p: 1 }}>{log.user?.name || log.updatedBy || 'Unknown'}</TableCell>
                                                <TableCell sx={{ p: 1 }}>{log.updatedAt ? new Date(log.updatedAt).toLocaleString() : ''}</TableCell>
                                                <TableCell sx={{ p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}><ChangesCell changes={log.changes || {}} /></TableCell>
                                                <TableCell sx={{ p: 1, maxWidth: 220, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    <Tooltip title={log.user?.name ? `Product updated by ${log.user.name}` : log.summary || ''} arrow>
                                                        <span>{log.user?.name ? `Product updated by ${log.user.name}` : log.summary || ''}</span>
                                                    </Tooltip>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Box>
                        </Card>
                    </DashboardContent>
                </> : <AccessDenied />
            }

        </>

    );
}
