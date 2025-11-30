import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, LinearProgress, Box, Typography } from '@mui/material';
import { PDFViewer, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define styles for the PDF
const styles = StyleSheet.create({
    viewer: {
        width: '100%',
        height: '100vh',
    },
    page: {
        flexDirection: 'column',
        backgroundColor: '#E4E4E4',
        padding: 10,
    },
    section: {
        margin: 1,
        padding: 1,
        flexGrow: 1,
    },
    title: {
        fontSize: 24,
        textAlign: 'center',
        marginBottom: 10,
    },
    table: {
        display: "table",
        width: "auto",
        borderStyle: "solid",
        borderWidth: 1,
        borderRightWidth: 0,
        borderBottomWidth: 0,
    },
    tableRow: {
        flexDirection: "row",
    },
    tableColHeader: {
        flexBasis: "25%",
        borderStyle: "solid",
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        backgroundColor: '#f2f2f2',
    },
    tableCol: {
        flexBasis: "25%",
        borderStyle: "solid",
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
    },
    tableCellHeader: {
        margin: 5,
        fontSize: 12,
        fontWeight: 'bold',
    },
    tableCell: {
        margin: 5,
        fontSize: 10,
    }
});

// Simulate row processing delay
const simulateProcessingDelay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const PdfReportModal = ({ open, onClose, headers, rows }) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const processRows = async () => {
            const totalRows = rows.length;
            let processedRows = 0;

            for (const row of rows) {
                await simulateProcessingDelay(50); // Simulate delay for processing each row
                processedRows++;

                const progressPercentage = Math.min((processedRows / totalRows) * 100, 100);
                setProgress(progressPercentage);
            }
        };

        if (open) {
            setProgress(0); // Reset progress when modal opens
            processRows();
        }

        return () => {
            setProgress(0); // Reset progress when modal closes
        };
    }, [open, rows]);

    return (
        <Dialog open={open} onClose={onClose} fullScreen>
            <Box display="flex" alignItems="center" justifyContent="space-between" p={2}>
                <DialogTitle>PDF Report</DialogTitle>
                <Box display="flex" alignItems="center" flex={1} mx={2}>
                    <LinearProgress variant="determinate" value={progress} style={{ width: '100%', marginRight: 10 }} />
                    <Typography variant="body2" color="textSecondary">{`${Math.round(progress)}%`}</Typography>
                </Box>
            </Box>
            <DialogContent>
                <PDFViewer style={styles.viewer}>
                    <Document>
                        <Page size="A4" style={styles.page}>
                            <View style={styles.section}>
                                <Text style={styles.title}>Inbox</Text>
                            </View>
                            <View style={styles.section}>
                                <View style={styles.table}>
                                    <View style={styles.tableRow}>
                                        {Object.keys(headers).map((key, idx) => (
                                            <View style={styles.tableColHeader} key={idx}>
                                                <Text style={styles.tableCellHeader}>{key}</Text>
                                            </View>
                                        ))}
                                    </View>
                                    {rows.map((row, idx) => (
                                        <View style={styles.tableRow} key={idx}>
                                            {Object.keys(headers).map((key, idx2) => (
                                                <View style={styles.tableCol} key={idx2}>
                                                    <Text style={styles.tableCell}>{row[key]}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </Page>
                    </Document>
                </PDFViewer>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="primary"><b>Close</b></Button>
            </DialogActions>
        </Dialog>
    );
};

export default PdfReportModal;
