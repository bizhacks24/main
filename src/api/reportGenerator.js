import React, { useState } from 'react';
import { Document, Page, Text, View, StyleSheet, PDFViewer } from '@react-pdf/renderer';

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#E4E4E4',
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },
});

// Create Document Component
export const MyDocument = ({ data }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.section}>
        <Text>Report Title</Text>
        <Text>Data: {data}</Text>
      </View>
      <View style={styles.section}>
        <Text>Generated using @react-pdf/renderer</Text>
      </View>
    </Page>
  </Document>
);



// const ReportGenerator = () => {
//   const [data, setData] = useState('Sample Data');

//   return (
//     <div>
//       <button onClick={() => setData('Updated Data')}>Generate Report</button>
//       <PDFViewer width="100%" height="600">
//         <MyDocument data={data} />
//       </PDFViewer>
//     </div>
//   );
// };




const ReportGenerator = ({ fields }) => {
    return (
        <PDFViewer style={styles.viewer}>
            <Document>
                <Page size="A4" style={styles.page}>
                    <View style={styles.section}>
                        <Text style={styles.title}>Report</Text>
                        <Text>Inbox</Text>
                    </View>
                    <View style={styles.section}>
                        {
                            fields.map((fld, idx) => (
                                <Text key={idx} style={styles.text}>{`${idx + 1}. ${fld.name}`}</Text>
                            ))
                        }
                    </View>
                    <View style={styles.section}>
                        <Text style={styles.text}>To continue saving records, please provide the necessary information.</Text>
                    </View>
                </Page>
            </Document>
        </PDFViewer>
  );
};   
        

export default ReportGenerator;
