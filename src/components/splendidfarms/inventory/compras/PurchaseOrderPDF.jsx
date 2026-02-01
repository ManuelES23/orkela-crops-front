import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";

// Registrar fuentes (opcional, usa las por defecto si no se cargan)
// Font.register({
//   family: 'Roboto',
//   src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Me5Q.ttf'
// });

// Estilos del PDF
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    backgroundColor: "#ffffff",
  },
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#2563eb",
    paddingBottom: 15,
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  companyName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 4,
  },
  companyInfo: {
    fontSize: 8,
    color: "#6b7280",
    marginBottom: 2,
  },
  orderTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 4,
  },
  orderNumber: {
    fontSize: 12,
    color: "#2563eb",
    fontWeight: "bold",
  },
  orderDate: {
    fontSize: 9,
    color: "#6b7280",
    marginTop: 4,
  },
  // Status badge
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginTop: 6,
  },
  statusText: {
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  // Secciones
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  // Info boxes
  infoGrid: {
    flexDirection: "row",
    gap: 15,
  },
  infoBox: {
    flex: 1,
    backgroundColor: "#f9fafb",
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  infoBoxTitle: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  infoLabel: {
    fontSize: 9,
    color: "#6b7280",
    width: 80,
  },
  infoValue: {
    fontSize: 9,
    color: "#1f2937",
    flex: 1,
    fontWeight: "medium",
  },
  // Tabla de productos
  table: {
    marginTop: 5,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#2563eb",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  tableHeaderCell: {
    color: "#ffffff",
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tableRowAlt: {
    backgroundColor: "#f9fafb",
  },
  tableCell: {
    fontSize: 9,
    color: "#374151",
  },
  // Anchos de columnas
  colProduct: { width: "35%" },
  colQuantity: { width: "12%", textAlign: "center" },
  colPrice: { width: "15%", textAlign: "right" },
  colDiscount: { width: "12%", textAlign: "center" },
  colTax: { width: "10%", textAlign: "center" },
  colTotal: { width: "16%", textAlign: "right" },
  // Totales
  totalsContainer: {
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  totalsBox: {
    width: 220,
    backgroundColor: "#f9fafb",
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  totalLabel: {
    fontSize: 9,
    color: "#6b7280",
  },
  totalValue: {
    fontSize: 9,
    color: "#1f2937",
    fontWeight: "medium",
  },
  totalRowMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#d1d5db",
  },
  totalLabelMain: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1f2937",
  },
  totalValueMain: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#2563eb",
  },
  // Notas
  notesSection: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#fffbeb",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#fcd34d",
  },
  notesTitle: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#92400e",
    marginBottom: 4,
  },
  notesText: {
    fontSize: 8,
    color: "#78350f",
    lineHeight: 1.4,
  },
  // Sección de firmas
  signaturesSection: {
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  signaturesTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 20,
    textAlign: "center",
  },
  signaturesGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 20,
  },
  signatureBox: {
    flex: 1,
    alignItems: "center",
  },
  signatureLine: {
    width: "100%",
    borderBottomWidth: 1,
    borderBottomColor: "#1f2937",
    marginBottom: 8,
    height: 60,
  },
  signatureName: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#1f2937",
    textAlign: "center",
    marginBottom: 2,
  },
  signatureRole: {
    fontSize: 8,
    color: "#6b7280",
    textAlign: "center",
  },
  // Footer
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    color: "#9ca3af",
    fontSize: 8,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 10,
  },
  footerText: {
    marginBottom: 2,
  },
});

// Configuración de estados
const STATUS_CONFIG = {
  draft: { label: "Borrador", color: "#6b7280", bg: "#f3f4f6" },
  pending: { label: "Pendiente", color: "#d97706", bg: "#fef3c7" },
  approved: { label: "Aprobada", color: "#059669", bg: "#d1fae5" },
  rejected: { label: "Rechazada", color: "#dc2626", bg: "#fee2e2" },
  sent: { label: "Enviada", color: "#2563eb", bg: "#dbeafe" },
  partial: { label: "Parcial", color: "#7c3aed", bg: "#ede9fe" },
  completed: { label: "Completada", color: "#059669", bg: "#d1fae5" },
  cancelled: { label: "Cancelada", color: "#dc2626", bg: "#fee2e2" },
};

// Función para formatear moneda
const formatCurrency = (value, currency = "MXN") => {
  if (!value) return "$0.00";
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: currency,
  }).format(value);
};

// Función para formatear fecha
const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

// Componente del documento PDF
const PurchaseOrderPDF = ({ order, companyInfo = {} }) => {
  const statusConfig = STATUS_CONFIG[order?.status] || STATUS_CONFIG.draft;

  // Calcular totales
  const calculateTotals = () => {
    const details = order?.details || [];
    const subtotal = details.reduce(
      (sum, d) =>
        sum +
        (d.quantity_ordered || d.quantityOrdered || 0) *
          (d.unit_price || d.unitPrice || 0),
      0,
    );
    const discount = details.reduce(
      (sum, d) =>
        sum +
        (d.quantity_ordered || d.quantityOrdered || 0) *
          (d.unit_price || d.unitPrice || 0) *
          ((d.discount_percent || d.discountPercent || 0) / 100),
      0,
    );
    const tax = details.reduce((sum, d) => {
      const lineSubtotal =
        (d.quantity_ordered || d.quantityOrdered || 0) *
        (d.unit_price || d.unitPrice || 0);
      const lineDiscount =
        lineSubtotal * ((d.discount_percent || d.discountPercent || 0) / 100);
      return (
        sum +
        (lineSubtotal - lineDiscount) * ((d.tax_rate || d.taxRate || 0) / 100)
      );
    }, 0);
    return { subtotal, discount, tax, total: subtotal - discount + tax };
  };

  const totals = calculateTotals();
  const currency = order?.currency_code || order?.currencyCode || "MXN";

  return (
    <Document>
      <Page size='LETTER' style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.companyName}>
              {companyInfo.name || "SPLENDID FARMS"}
            </Text>
            <Text style={styles.companyInfo}>
              {companyInfo.address || "Dirección de la empresa"}
            </Text>
            <Text style={styles.companyInfo}>
              {companyInfo.phone || "Tel: (000) 000-0000"}
            </Text>
            <Text style={styles.companyInfo}>
              {companyInfo.email || "contacto@empresa.com"}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.orderTitle}>ORDEN DE COMPRA</Text>
            <Text style={styles.orderNumber}>
              {order?.order_number || order?.orderNumber || "OC-000000"}
            </Text>
            <Text style={styles.orderDate}>
              Fecha: {formatDate(order?.order_date || order?.orderDate)}
            </Text>
            <View
              style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}
            >
              <Text style={[styles.statusText, { color: statusConfig.color }]}>
                {statusConfig.label}
              </Text>
            </View>
          </View>
        </View>

        {/* Información del proveedor y orden */}
        <View style={styles.section}>
          <View style={styles.infoGrid}>
            {/* Proveedor */}
            <View style={styles.infoBox}>
              <Text style={styles.infoBoxTitle}>Proveedor</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Razón Social:</Text>
                <Text style={styles.infoValue}>
                  {order?.supplier?.business_name || "-"}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nombre Com.:</Text>
                <Text style={styles.infoValue}>
                  {order?.supplier?.trade_name || "-"}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>RFC:</Text>
                <Text style={styles.infoValue}>
                  {order?.supplier?.tax_id || "-"}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Teléfono:</Text>
                <Text style={styles.infoValue}>
                  {order?.supplier?.phone || "-"}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email:</Text>
                <Text style={styles.infoValue}>
                  {order?.supplier?.email || "-"}
                </Text>
              </View>
            </View>

            {/* Detalles de la orden */}
            <View style={styles.infoBox}>
              <Text style={styles.infoBoxTitle}>Detalles de la Orden</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Fecha Esperada:</Text>
                <Text style={styles.infoValue}>
                  {formatDate(order?.expected_date || order?.expectedDate)}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Días de Crédito:</Text>
                <Text style={styles.infoValue}>
                  {order?.payment_terms ?? order?.paymentTerms ?? 0} días
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Moneda:</Text>
                <Text style={styles.infoValue}>{currency}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Método Envío:</Text>
                <Text style={styles.infoValue}>
                  {order?.shipping_method || order?.shippingMethod || "-"}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Condiciones:</Text>
                <Text style={styles.infoValue}>
                  {order?.payment_conditions || order?.paymentConditions || "-"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Dirección de envío */}
        {(order?.shipping_address || order?.shippingAddress) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Dirección de Entrega</Text>
            <Text style={{ fontSize: 9, color: "#374151" }}>
              {order?.shipping_address || order?.shippingAddress}
            </Text>
          </View>
        )}

        {/* Tabla de productos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detalle de Productos</Text>
          <View style={styles.table}>
            {/* Header de tabla */}
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, styles.colProduct]}>
                Producto
              </Text>
              <Text style={[styles.tableHeaderCell, styles.colQuantity]}>
                Cantidad
              </Text>
              <Text style={[styles.tableHeaderCell, styles.colPrice]}>
                P. Unitario
              </Text>
              <Text style={[styles.tableHeaderCell, styles.colDiscount]}>
                Desc. %
              </Text>
              <Text style={[styles.tableHeaderCell, styles.colTax]}>IVA %</Text>
              <Text style={[styles.tableHeaderCell, styles.colTotal]}>
                Total
              </Text>
            </View>

            {/* Filas de productos */}
            {(order?.details || []).map((detail, index) => {
              const qty =
                detail.quantity_ordered || detail.quantityOrdered || 0;
              const price = detail.unit_price || detail.unitPrice || 0;
              const disc =
                detail.discount_percent || detail.discountPercent || 0;
              const tax = detail.tax_rate || detail.taxRate || 0;
              const subtotal = qty * price;
              const discountAmt = subtotal * (disc / 100);
              const taxAmt = (subtotal - discountAmt) * (tax / 100);
              const lineTotal = subtotal - discountAmt + taxAmt;

              return (
                <View
                  key={index}
                  style={[
                    styles.tableRow,
                    index % 2 === 1 && styles.tableRowAlt,
                  ]}
                >
                  <Text style={[styles.tableCell, styles.colProduct]}>
                    {detail.product?.name ||
                      detail.productName ||
                      `Producto ${index + 1}`}
                  </Text>
                  <Text style={[styles.tableCell, styles.colQuantity]}>
                    {qty}
                  </Text>
                  <Text style={[styles.tableCell, styles.colPrice]}>
                    {formatCurrency(price, currency)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colDiscount]}>
                    {disc}%
                  </Text>
                  <Text style={[styles.tableCell, styles.colTax]}>{tax}%</Text>
                  <Text style={[styles.tableCell, styles.colTotal]}>
                    {formatCurrency(lineTotal, currency)}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Totales */}
          <View style={styles.totalsContainer}>
            <View style={styles.totalsBox}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Subtotal:</Text>
                <Text style={styles.totalValue}>
                  {formatCurrency(totals.subtotal, currency)}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Descuento:</Text>
                <Text style={styles.totalValue}>
                  -{formatCurrency(totals.discount, currency)}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>IVA:</Text>
                <Text style={styles.totalValue}>
                  {formatCurrency(totals.tax, currency)}
                </Text>
              </View>
              <View style={styles.totalRowMain}>
                <Text style={styles.totalLabelMain}>TOTAL:</Text>
                <Text style={styles.totalValueMain}>
                  {formatCurrency(totals.total, currency)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Notas */}
        {(order?.notes ||
          order?.delivery_instructions ||
          order?.deliveryInstructions) && (
          <View style={styles.notesSection}>
            <Text style={styles.notesTitle}>
              Notas / Instrucciones de Entrega
            </Text>
            <Text style={styles.notesText}>
              {order?.notes}
              {order?.notes &&
              (order?.delivery_instructions || order?.deliveryInstructions)
                ? "\n\n"
                : ""}
              {order?.delivery_instructions || order?.deliveryInstructions}
            </Text>
          </View>
        )}

        {/* Sección de firmas */}
        <View style={styles.signaturesSection}>
          <Text style={styles.signaturesTitle}>AUTORIZACIONES</Text>
          <View style={styles.signaturesGrid}>
            {/* Solicitado por */}
            <View style={styles.signatureBox}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureName}>
                {order?.requested_by ||
                  order?.requestedBy ||
                  "________________"}
              </Text>
              <Text style={styles.signatureRole}>Solicitado por</Text>
            </View>

            {/* Jefe de Área */}
            <View style={styles.signatureBox}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureName}>
                {order?.department_head ||
                  order?.departmentHead ||
                  "________________"}
              </Text>
              <Text style={styles.signatureRole}>
                Jefe de Área / Departamento
              </Text>
            </View>

            {/* Autorizado por */}
            <View style={styles.signatureBox}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureName}>
                {order?.authorized_by_name ||
                  order?.authorizedByName ||
                  "________________"}
              </Text>
              <Text style={styles.signatureRole}>Autorizado por</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Este documento es una orden de compra oficial y debe ser firmado por
            las partes autorizadas.
          </Text>
          <Text style={styles.footerText}>
            Generado el{" "}
            {new Date().toLocaleDateString("es-MX", {
              day: "2-digit",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default PurchaseOrderPDF;
