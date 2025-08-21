"use client";

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { fetchOrderLogs } from 'src/redux/actions/OrderActions';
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

// Helper to flatten and sort logs for display
function prepareLogRows(logGroups: any[][]) {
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
        if (Array.isArray(compareVal)) {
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

const columns = [
    { field: 'version', label: 'Version' },
    { field: 'invoiceNumber', label: 'Invoice Number' },
    { field: 'user', label: 'User' },
    { field: 'updatedAt', label: 'Updated At' },
    { field: 'changes', label: 'Changes' },
    { field: 'summary', label: 'Summary' },
];

// Group logs by invoiceNumber and sort by version descending
function groupLogsByInvoiceNumber(logs: any[]) {
    const groups: Record<string, any[]> = {};
    logs.forEach((log) => {
        const key = log.invoiceNumber || 'unknown';
        if (!groups[key]) groups[key] = [];
        groups[key].push(log);
    });
    // Sort each group by version descending (latest first)
    return Object.values(groups).map((group) =>
        group.sort((a, b) => (b.version ?? 0) - (a.version ?? 0))
    );
}

export default function OrderLogsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const [search, setSearch] = useState('');
    const logsState = useSelector((state: RootState) => state.orderLogs) as { logs: any; loading: boolean };
    const logsRaw = logsState?.logs || [];
    const loading = logsState?.loading || false;
    const userLogin = useSelector((state: any) => state.userLogin);
    const { userInfo } = userLogin;

    // Always group by invoiceNumber
    const groupedLogs = groupLogsByInvoiceNumber(logsRaw);
    const [selectedVersionIdx, setSelectedVersionIdx] = useState<{ [groupIdx: number]: number }>({});

    useEffect(() => {
        dispatch(fetchOrderLogs());
    }, [dispatch]);

    const filteredGroups = useMemo(() => {
        if (!groupedLogs.length) return [];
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
    }, [groupedLogs, search]);

    if (!userInfo?.permissions?.orders?.view) return <AccessDenied />;

    return (
        <>
            {userInfo?.role === 'suadmin' ? (
                <DashboardContent>
                    <CustomBreadcrumbs
                        heading="Order Logs"
                        links={[
                            { name: 'Dashboard', href: '/dashboard' },
                            { name: 'Order Logs' },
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
                                    {filteredGroups.map((group: any[], groupIdx: number) => {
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
                                                <TableCell sx={{ p: 1, fontFamily: 'monospace' }}>{selectedLog.invoiceNumber ?? ''}</TableCell>
                                                <TableCell sx={{ p: 1 }}>{selectedLog.user?.name || selectedLog.updatedBy || 'Unknown'}</TableCell>
                                                <TableCell sx={{ p: 1 }}>{selectedLog.updatedAt ? new Date(selectedLog.updatedAt).toLocaleString() : ''}</TableCell>
                                                <TableCell sx={{ p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}><ChangesCell changes={selectedLog.changes || {}} /></TableCell>
                                                <TableCell sx={{ p: 1, maxWidth: 220, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    <Tooltip title={selectedLog.user?.name ? `Order updated by ${selectedLog.user.name}` : selectedLog.summary || ''} arrow>
                                                        <span>{selectedLog.user?.name ? `Order updated by ${selectedLog.user.name}` : selectedLog.summary || ''}</span>
                                                    </Tooltip>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </Box>
                    </Card>
                </DashboardContent>
            ) : <AccessDenied />}
        </>
    );
}
