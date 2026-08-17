import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Fonction pour exporter en CSV (utilise XLSX pour générer CSV aussi)
export const exportToCSV = (data, filename = 'transactions') => {
  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
};

// Fonction pour exporter en Excel
export const exportToExcel = (data, filename = 'transactions') => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Transactions');
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

// Fonction pour exporter en PDF
export const exportToPDF = (data, filename = 'transactions', title = 'Historique des transactions') => {
  const doc = new jsPDF();
  
  // Titre
  doc.setFontSize(18);
  doc.text(title, 14, 22);
  
  // Sous-titre
  doc.setFontSize(12);
  doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);
  
  // Tableau
  const tableColumn = ['Type', 'Montant', 'Date', 'Compte source', 'Compte destination'];
  const tableRows = data.map(tx => [
    tx.type || '',
    `${Number(tx.amount || 0).toLocaleString('fr-TN')} DT`,
    new Date(tx.createdAt).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }),
    tx.fromAccountId || '',
    tx.toAccountId || '',
  ]);
  
  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    theme: 'striped',
    styles: { fontSize: 8 },
    headStyles: { fillColor: [16, 185, 129] }, // Vert émeraude
  });
  
  doc.save(`${filename}.pdf`);
};

// Fonction pour préparer les données d'export (formatage)
export const prepareExportData = (transactions, accounts) => {
  return transactions.map(tx => {
    const fromAccount = accounts.find(a => a.id === tx.fromAccountId);
    const toAccount = accounts.find(a => a.id === tx.toAccountId);
    return {
      type: tx.type || '',
      amount: Number(tx.amount || 0),
      date: new Date(tx.createdAt).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }),
      'compte source': fromAccount ? `${fromAccount.type} - ${fromAccount.accountNumber}` : '',
      'compte destination': toAccount ? `${toAccount.type} - ${toAccount.accountNumber}` : '',
    };
  });
};