import {
  pdf,
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import {
  Document as DocxDocument,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from "docx";

// ─────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const formatLongDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
};

const fmtMoney = (n) => {
  if (n === null || n === undefined || n === "") return "—";
  const num = Number(n);
  if (isNaN(num)) return String(n);
  return num.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  });
};

const contractTypeLabel = (t) =>
  t === "permanent"
    ? "POR TIEMPO INDETERMINADO (PLANTA)"
    : "POR TIEMPO DETERMINADO (TEMPORAL)";

const paymentFrequencyLabel = (f) =>
  ({ weekly: "semanal", biweekly: "quincenal", monthly: "mensual" })[f] ||
  f ||
  "—";

/**
 * Construye los párrafos del contrato como array de strings.
 */
const buildContractBody = (contract) => {
  const fullName =
    contract.snapshotFullName || contract.employee?.fullName || "—";
  const curp = contract.snapshotCurp || "—";
  const rfc = contract.snapshotRfc || "—";
  const nss = contract.snapshotNss || "—";
  const position = contract.snapshotPosition || "—";
  const department = contract.snapshotDepartment || "—";
  const workLocation = contract.snapshotWorkLocation || "—";
  const salary = fmtMoney(contract.snapshotSalary);
  const paymentFreq = paymentFrequencyLabel(contract.snapshotPaymentFrequency);
  const weeklyHours = contract.snapshotWeeklyHours || "—";
  const startDate = formatLongDate(contract.startDate);
  const endDate = contract.endDate
    ? formatLongDate(contract.endDate)
    : "vigencia indeterminada";
  const today = formatLongDate(new Date().toISOString());

  return [
    {
      title:
        "CONTRATO INDIVIDUAL DE TRABAJO " +
        contractTypeLabel(contract.contractType),
    },
    {
      text: `Contrato individual de trabajo que celebran por una parte SPLENDID FARMS S.A. DE C.V., representada en este acto por su Representante Legal, a quien en lo sucesivo se le denominará "EL PATRÓN", y por la otra parte el(la) C. ${fullName}, a quien en lo sucesivo se le denominará "EL TRABAJADOR", al tenor de las siguientes declaraciones y cláusulas:`,
    },
    { heading: "DECLARACIONES" },
    {
      text: `I. Declara EL TRABAJADOR llamarse como ha quedado escrito, contar con CURP ${curp}, RFC ${rfc} y NSS ${nss}, ser mexicano(a) y manifestar bajo protesta de decir verdad que cuenta con los conocimientos, aptitudes y experiencia necesarios para desempeñar el puesto que se le encomienda.`,
    },
    {
      text: `II. Declara EL PATRÓN ser una empresa legalmente constituida conforme a las leyes mexicanas y requerir los servicios de EL TRABAJADOR para el desempeño de las labores propias del puesto contratado.`,
    },
    { heading: "CLÁUSULAS" },
    {
      text: `PRIMERA — OBJETO. EL TRABAJADOR se obliga a prestar sus servicios personales subordinados a EL PATRÓN desempeñando el puesto de "${position}" adscrito al área/departamento de "${department}", con lugar de prestación de servicios en "${workLocation}".`,
    },
    {
      text: `SEGUNDA — DURACIÓN. El presente contrato es ${contractTypeLabel(contract.contractType).toLowerCase()}, iniciando su vigencia el ${startDate} y concluyendo el ${endDate}.`,
    },
    {
      text: `TERCERA — JORNADA. EL TRABAJADOR cumplirá una jornada laboral de ${weeklyHours} horas semanales, conforme al horario que le indique EL PATRÓN, respetando los días de descanso establecidos por la Ley Federal del Trabajo.`,
    },
    {
      text: `CUARTA — SALARIO. EL PATRÓN se obliga a pagar a EL TRABAJADOR un salario de ${salary} con periodicidad ${paymentFreq}, mediante transferencia electrónica o el medio que ambas partes acuerden, descontando las retenciones legales aplicables.`,
    },
    {
      text: `QUINTA — PRESTACIONES. EL TRABAJADOR gozará de las prestaciones mínimas establecidas en la Ley Federal del Trabajo (aguinaldo, vacaciones, prima vacacional, prima dominical, días de descanso) y de aquellas adicionales que llegare a otorgar EL PATRÓN.`,
    },
    {
      text: `SEXTA — OBLIGACIONES DEL TRABAJADOR. EL TRABAJADOR se obliga a desempeñar sus labores con la mayor diligencia, eficiencia y cuidado, observando las disposiciones del Reglamento Interior de Trabajo, las normas de seguridad e higiene y las instrucciones de sus superiores jerárquicos.`,
    },
    {
      text: `SÉPTIMA — CONFIDENCIALIDAD. EL TRABAJADOR se obliga a guardar absoluta reserva sobre la información, procesos, datos comerciales, técnicos, agrícolas y de cualquier índole a que tenga acceso con motivo de sus labores, durante la vigencia del contrato y posterior a su terminación.`,
    },
    {
      text: `OCTAVA — TERMINACIÓN. El presente contrato podrá darse por terminado por las causas establecidas en los artículos 47, 51 y 53 de la Ley Federal del Trabajo, así como por mutuo consentimiento de las partes.`,
    },
    {
      text: `NOVENA — JURISDICCIÓN. Para la interpretación y cumplimiento del presente contrato, las partes se someten expresamente a la jurisdicción de los tribunales y autoridades laborales competentes.`,
    },
    contract.notes
      ? { text: `DÉCIMA — NOTAS ADICIONALES. ${contract.notes}` }
      : null,
    {
      text: `Leído que fue el presente contrato y enteradas las partes de su contenido y alcance legal, lo firman por duplicado en la fecha ${today}.`,
    },
    { signatures: true },
  ].filter(Boolean);
};

// ─────────────────────────────────────────────────────────────────
// PDF (react-pdf)
// ─────────────────────────────────────────────────────────────────
const pdfStyles = StyleSheet.create({
  page: {
    paddingTop: 50,
    paddingBottom: 60,
    paddingHorizontal: 60,
    fontSize: 11,
    fontFamily: "Helvetica",
    lineHeight: 1.5,
    color: "#1f2937",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottom: "1pt solid #2563eb",
    paddingBottom: 10,
    marginBottom: 18,
  },
  brand: { fontSize: 14, fontWeight: 700, color: "#2563eb" },
  meta: { fontSize: 9, textAlign: "right", color: "#6b7280" },
  title: {
    fontSize: 13,
    textAlign: "center",
    fontWeight: 700,
    marginBottom: 18,
    color: "#111827",
  },
  heading: {
    fontSize: 12,
    fontWeight: 700,
    marginTop: 14,
    marginBottom: 6,
    color: "#1f2937",
  },
  paragraph: { textAlign: "justify", marginBottom: 8 },
  signaturesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 50,
  },
  signatureBox: { width: "45%", alignItems: "center" },
  signatureLine: {
    borderTop: "1pt solid #111827",
    width: "100%",
    marginBottom: 4,
  },
  signatureLabel: { fontSize: 9, color: "#374151", textAlign: "center" },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 60,
    right: 60,
    fontSize: 8,
    color: "#9ca3af",
    textAlign: "center",
    borderTop: "1pt solid #e5e7eb",
    paddingTop: 6,
  },
});

const ContractPdfDoc = ({ contract }) => {
  const blocks = buildContractBody(contract);
  const fullName =
    contract.snapshotFullName || contract.employee?.fullName || "—";

  return (
    <Document
      title={`Contrato ${contract.code}`}
      author='SENTINEL'
      subject={`Contrato individual de trabajo · ${fullName}`}
    >
      <Page size='LETTER' style={pdfStyles.page}>
        <View style={pdfStyles.header} fixed>
          <Text style={pdfStyles.brand}>SPLENDID FARMS</Text>
          <View>
            <Text style={pdfStyles.meta}>Folio: {contract.code}</Text>
            <Text style={pdfStyles.meta}>Versión: v{contract.version}</Text>
            <Text style={pdfStyles.meta}>
              Fecha: {formatLongDate(new Date().toISOString())}
            </Text>
          </View>
        </View>

        {blocks.map((b, i) => {
          if (b.title)
            return (
              <Text key={i} style={pdfStyles.title}>
                {b.title}
              </Text>
            );
          if (b.heading)
            return (
              <Text key={i} style={pdfStyles.heading}>
                {b.heading}
              </Text>
            );
          if (b.signatures) {
            return (
              <View key={i} style={pdfStyles.signaturesRow}>
                <View style={pdfStyles.signatureBox}>
                  <View style={pdfStyles.signatureLine} />
                  <Text style={pdfStyles.signatureLabel}>EL PATRÓN</Text>
                  <Text style={pdfStyles.signatureLabel}>
                    SPLENDID FARMS S.A. DE C.V.
                  </Text>
                </View>
                <View style={pdfStyles.signatureBox}>
                  <View style={pdfStyles.signatureLine} />
                  <Text style={pdfStyles.signatureLabel}>EL TRABAJADOR</Text>
                  <Text style={pdfStyles.signatureLabel}>{fullName}</Text>
                </View>
              </View>
            );
          }
          return (
            <Text key={i} style={pdfStyles.paragraph}>
              {b.text}
            </Text>
          );
        })}

        <Text
          style={pdfStyles.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            `Contrato ${contract.code} · Página ${pageNumber} de ${totalPages}`
          }
        />
      </Page>
    </Document>
  );
};

export const downloadContractPdf = async (contract) => {
  const blob = await pdf(<ContractPdfDoc contract={contract} />).toBlob();
  saveAs(blob, `${contract.code}_v${contract.version}.pdf`);
};

// ─────────────────────────────────────────────────────────────────
// DOCX (docx)
// ─────────────────────────────────────────────────────────────────
export const downloadContractDocx = async (contract) => {
  const blocks = buildContractBody(contract);
  const fullName =
    contract.snapshotFullName || contract.employee?.fullName || "—";

  const children = [];

  // Encabezado
  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({
          text: `Folio: ${contract.code}  ·  v${contract.version}  ·  ${formatLongDate(new Date().toISOString())}`,
          size: 18,
          color: "6B7280",
        }),
      ],
    }),
    new Paragraph({ text: "" }),
  );

  blocks.forEach((b) => {
    if (b.title) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 240 },
          children: [new TextRun({ text: b.title, bold: true, size: 28 })],
        }),
      );
    } else if (b.heading) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 240, after: 120 },
          children: [new TextRun({ text: b.heading, bold: true, size: 24 })],
        }),
      );
    } else if (b.signatures) {
      children.push(
        new Paragraph({ text: "" }),
        new Paragraph({ text: "" }),
        new Paragraph({ text: "" }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "____________________________          ____________________________",
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: `EL PATRÓN                                                            EL TRABAJADOR`,
              bold: true,
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: `SPLENDID FARMS S.A. DE C.V.                              ${fullName}`,
            }),
          ],
        }),
      );
    } else if (b.text) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 160 },
          children: [new TextRun({ text: b.text, size: 22 })],
        }),
      );
    }
  });

  const doc = new DocxDocument({
    creator: "SENTINEL",
    title: `Contrato ${contract.code}`,
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${contract.code}_v${contract.version}.docx`);
};
