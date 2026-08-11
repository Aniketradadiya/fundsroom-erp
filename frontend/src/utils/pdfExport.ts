import { jsPDF } from 'jspdf';

export const exportChallanPDF = (challan: any, items: any[]) => {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(15, 22, 38);
  doc.rect(0, 0, 210, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('FUNDSROOM OPERATIONS PORTAL', 14, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('OFFICIAL SALES DELIVERY CHALLAN INVOICE', 14, 28);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(challan.challan_number || 'CH-2026-0000', 196, 22, { align: 'right' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Status: ${challan.status}`, 196, 28, { align: 'right' });

  // Customer & Order Info
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('CUSTOMER DETAILS:', 14, 52);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Customer: ${challan.customer_name || 'N/A'}`, 14, 60);
  doc.text(`Business: ${challan.business_name || 'N/A'}`, 14, 66);
  doc.text(`Mobile: ${challan.customer_mobile || 'N/A'}`, 14, 72);
  doc.text(`GST No: ${challan.gst_number || 'N/A'}`, 14, 78);

  doc.setFont('helvetica', 'bold');
  doc.text('CHALLAN METADATA:', 120, 52);

  doc.setFont('helvetica', 'normal');
  doc.text(`Challan Date: ${new Date(challan.created_at).toLocaleDateString()}`, 120, 60);
  doc.text(`Prepared By: ${challan.created_by_name || 'System User'}`, 120, 66);
  doc.text(`Total Quantity: ${challan.total_quantity} items`, 120, 72);
  doc.text(`Total Amount: Rs. ${Number(challan.total_amount || 0).toLocaleString('en-IN')}`, 120, 78);

  // Line Divider
  doc.setDrawColor(203, 213, 225);
  doc.line(14, 86, 196, 86);

  // Table Header
  let y = 96;
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y - 6, 182, 10, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(51, 65, 85);
  doc.text('#', 18, y);
  doc.text('Product Name', 30, y);
  doc.text('SKU', 110, y);
  doc.text('Unit Price', 145, y);
  doc.text('Qty', 170, y);
  doc.text('Total (Rs)', 194, y, { align: 'right' });

  // Items
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);

  items.forEach((item, index) => {
    y += 10;
    const subtotal = Number(item.quantity) * Number(item.unit_price);
    doc.text(String(index + 1), 18, y);
    doc.text(item.product_name.substring(0, 38), 30, y);
    doc.text(item.sku, 110, y);
    doc.text(`Rs. ${Number(item.unit_price).toLocaleString('en-IN')}`, 145, y);
    doc.text(String(item.quantity), 172, y);
    doc.text(`Rs. ${subtotal.toLocaleString('en-IN')}`, 194, y, { align: 'right' });
  });

  // Footer total
  y += 14;
  doc.line(14, y, 196, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('GRAND TOTAL:', 130, y);
  doc.text(`Rs. ${Number(challan.total_amount || 0).toLocaleString('en-IN')}`, 194, y, { align: 'right' });

  // Terms & Conditions
  y += 25;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Terms & Conditions:', 14, y);
  doc.text('1. Received goods in good condition and correct quantity as stated above.', 14, y + 5);
  doc.text('2. This sales challan serves as proof of warehouse stock reduction and dispatch.', 14, y + 10);

  // Save PDF
  doc.save(`${challan.challan_number || 'Challan'}_Fundsroom.pdf`);
};
