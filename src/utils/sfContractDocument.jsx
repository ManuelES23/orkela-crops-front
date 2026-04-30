import {
  pdf,
  Document,
  Page,
  Text,
  View,
  Image,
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
  ImageRun,
} from "docx";
import { API_URL, STORAGE_KEYS } from "../config/api.config";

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

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const getAgeFromBirthDate = (birthDateIso) => {
  if (!birthDateIso) return "____";
  const birthDate = new Date(birthDateIso);
  if (isNaN(birthDate.getTime())) return "____";

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age -= 1;
  }

  return age > 0 ? String(age) : "____";
};

const isEmpacadorContract = (contract) => {
  const position = normalizeText(
    contract.snapshotPosition || contract.employee?.position,
  );
  const department = normalizeText(
    contract.snapshotDepartment || contract.employee?.department,
  );

  return position.includes("empacador") || department.includes("empacador");
};

const getBackendOrigin = () => {
  const cleanApi = String(API_URL || "").replace(/\/+$/, "");
  const withoutApi = cleanApi.replace(/\/api$/i, "");
  try {
    return new URL(withoutApi).origin;
  } catch {
    return typeof window !== "undefined" ? window.location.origin : "";
  }
};

const resolveAssetUrl = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return null;
  if (
    raw.startsWith("http://") ||
    raw.startsWith("https://") ||
    raw.startsWith("data:") ||
    raw.startsWith("blob:")
  ) {
    return raw;
  }
  const backendOrigin = getBackendOrigin();
  if (typeof window === "undefined") return raw;
  if (raw.startsWith("/storage/") || raw.startsWith("storage/")) {
    const path = raw.startsWith("/") ? raw : `/${raw}`;
    return `${backendOrigin}${path}`;
  }
  if (raw.startsWith("/")) {
    return `${window.location.origin}${raw}`;
  }
  return `${window.location.origin}/${raw}`;
};

const getEnterpriseBranding = (contract) => {
  const logo =
    contract.enterpriseLogo ||
    contract.enterprise?.logo ||
    contract.enterprise?.logoUrl ||
    contract.enterprise?.logo_url ||
    contract.employee?.enterprise?.logo ||
    contract.employee?.enterprise?.logoUrl ||
    contract.employee?.enterprise?.logo_url ||
    null;
  const name =
    contract.enterpriseName ||
    contract.enterprise?.name ||
    contract.employee?.enterprise?.name ||
    "SPLENDID FARMS";

  return {
    logoUrl: resolveAssetUrl(logo),
    name,
  };
};

const loadImageBuffer = async (url) => {
  if (!url) return null;
  try {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const response = await fetch(url, {
      mode: "cors",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!response.ok) return null;
    const arrayBuffer = await response.arrayBuffer();
    const contentType =
      response.headers.get("content-type")?.split(";")?.[0] || null;
    return {
      bytes: new Uint8Array(arrayBuffer),
      mime: contentType,
    };
  } catch {
    return null;
  }
};

const bytesToDataUrl = (bytes, mime = "image/png") => {
  if (!bytes?.length) return null;
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:${mime};base64,${btoa(binary)}`;
};

const loadImageDataUrl = async (url) => {
  const image = await loadImageBuffer(url);
  if (!image?.bytes?.length) return null;

  const ext = String(url || "").toLowerCase();
  const fallbackMime =
    ext.includes(".jpg") || ext.includes(".jpeg")
      ? "image/jpeg"
      : ext.includes(".webp")
        ? "image/webp"
        : ext.includes(".svg")
          ? "image/svg+xml"
          : "image/png";
  const mime = image.mime || fallbackMime;

  return bytesToDataUrl(image.bytes, mime);
};

const PATRON_SIGNATURE_PATH = "/img/firmas/Firma%20Hector.png";
const TESTIGO_SIGNATURE_PATH = "/img/firmas/Firma%20Isamara.png";

const buildAddress = (employee) => {
  if (!employee)
    return "________________________________________________________________________";

  const parts = [
    employee.addressStreet,
    employee.addressNumber,
    employee.addressInterior,
    employee.addressColony,
    employee.addressCity,
    employee.addressState,
    employee.addressZip,
  ]
    .filter((v) => v !== null && v !== undefined && String(v).trim() !== "")
    .map((v) => String(v).trim());

  return parts.length
    ? parts.join(", ")
    : "________________________________________________________________________";
};

// Helper para crear segmentos de texto con/sin negrita
// seg(texto)         → segmento normal
// seg(texto, true)   → segmento en negrita (dato del empleado)
const seg = (t, bold = false) => ({ t: String(t ?? ""), b: bold });

const buildEmpacadorDestajoBody = (contract) => {
  const employee = contract.employee || {};
  const fullName =
    contract.snapshotFullName ||
    employee.fullName ||
    "______________________________________________________";
  const genderMap = {
    male: "masculino",
    female: "femenino",
    other: "otro",
  };
  const gender = genderMap[employee.gender] || "____________";
  const civilStatusMap = {
    soltero: "soltero(a)",
    casado: "casado(a)",
    union_libre: "union libre",
    divorciado: "divorciado(a)",
    viudo: "viudo(a)",
  };
  const civilStatus = civilStatusMap[employee.maritalStatus] || "_____________";
  const age = getAgeFromBirthDate(employee.birthDate);
  const address = buildAddress(employee);
  const nss =
    contract.snapshotNss ||
    employee.nss ||
    "__________________________________________________________________________";
  const emergencyPhone =
    employee.emergencyPhone || "______________________________________________";
  const today = formatLongDate(new Date().toISOString());

  return [
    {
      title: "CONTRATO INDIVIDUAL DE TRABAJO POR TIEMPO DETERMINADO",
    },
    {
      segments: [
        seg(
          `QUE CELEBRAN POR UNA PARTE LA EMPRESA SPLENDID FARMS S.P.R. DE R.L., A QUIEN EN LO SUCESIVO SE DENOMINARA COMO "EL PATRON" REPRESENTADA EN ESTE ACTO POR EL C. HECTOR VALENZUELA MIGUEL Y, POR LA OTRA, POR SUS PROPIOS DERECHOS EL CIUDADANO `,
        ),
        seg(fullName, true),
        seg(
          `, A QUIEN EN LO SUCESIVO Y PARA EFECTOS DEL PRESENTE CONTRATO SE DENOMINARA COMO "EL TRABAJADOR". DE FORMA CONJUNTA A DICHOS CONTRATANTES SE LES DENOMINARA COMO "LAS PARTES", AL TENOR DE LAS SIGUIENTES DECLARACIONES Y CLAUSULAS.`,
        ),
      ],
    },
    { heading: "DECLARACIONES" },
    {
      text: "PRIMERA: Ambas partes se reconocen la personalidad juridica con que comparecen, y manifiestan tener capacidad juridica para contratar.",
    },
    {
      segments: [
        seg(
          `SEGUNDA: Declara "EL TRABAJADOR", llamarse como quedo escrito, es mayor de edad, de sexo `,
        ),
        seg(gender, true),
        seg(`, de Nacionalidad Mexicana, de estado civil `),
        seg(civilStatus, true),
        seg(`, de `),
        seg(age, true),
        seg(` anos de edad y con domicilio particular en `),
        seg(address, true),
        seg(`.`),
      ],
    },
    {
      text:
        "TERCERA: Declara " +
        '"EL PATRON" que: A) Es una Sociedad Mercantil de Nacionalidad Mexicana, constituida de acuerdo con las Leyes de los Estados Unidos Mexicanos. B) Que tiene su domicilio en Blvd. Adolfo Lopez Mateos No. 1460 Nte. Fraccionamiento Las Fuentes, Los Mochis, Sinaloa.',
    },
    { heading: "CLAUSULAS" },
    {
      text:
        "PRIMERA: " +
        '"EL PATRON" contrata a "EL TRABAJADOR" por TIEMPO DETERMINADO para prestar sus servicios y labores durante la Temporada 2025-2026 en el puesto de Empacador de Mango, con base en el articulo 37 de la Ley Federal del Trabajo.',
    },
    {
      text: "SEGUNDA: La vigencia de la relacion laboral amparada en este contrato sera de 6 meses, contados a partir desde la redaccion y firma de este documento.",
    },
    {
      text:
        "TERCERA: " +
        '"EL TRABAJADOR" se compromete a realizar las labores consistentes en empacado de mango y todas aquellas inherentes a su puesto, con esmero, dedicacion y eficacia, acatando Reglamento Interior de Trabajo, Codigo de Conducta y politicas de inocuidad.',
    },
    {
      text:
        "CUARTA: Condiciones de trabajo basadas en igualdad sustantiva conforme a los articulos 56 y 57 de la LFT; " +
        '"EL PATRON" proporcionara pago equitativo por trabajo de valor equivalente.',
    },
    {
      text: "QUINTA: Con base en el articulo 59 de la LFT, la jornada laboral sera de lunes a sabado de 8:00 a 17:00 horas, con 60 minutos para alimentos y descanso dominical.",
    },
    {
      text:
        "SEXTA: " +
        '"EL TRABAJADOR" consiente que "EL PATRON" pueda modificar horario o distribucion de jornada sin afectar categoria y salario, respetando limites legales.',
    },
    {
      text:
        "SEPTIMA: " +
        '"LAS PARTES" podran convenir tiempo extraordinario voluntario por orden de "EL PATRON", remunerado conforme a los articulos 66 y 67 de la LFT.',
    },
    {
      text: "OCTAVA: Las partes acuerdan remuneracion a destajo (unidad de obra): $2.00 MXN por cada caja de 18.4 kg debidamente empacada y aceptada por supervision. Incluye parte proporcional de descanso del septimo dia. El pago sera semanal, los sabados, en efectivo, contra firma de recibo.",
    },
    {
      text:
        "OCTAVA BIS: SALARIO MINIMO GARANTIZADO. " +
        '"EL PATRON" garantiza que el pago semanal no sera inferior al salario minimo vigente por jornada ordinaria, conforme a los articulos 83 y 84 de la LFT.',
    },
    {
      text:
        "NOVENA: " +
        '"EL TRABAJADOR" disfrutara de los dias de descanso obligatorio previstos en el articulo 74 de la LFT, con salario integro.',
    },
    {
      text:
        "DECIMA: Cualquier violacion al presente contrato, reglamento interior o a los articulos 46, 47 y 53 de la LFT por parte de " +
        '"EL TRABAJADOR" sera causal de rescision sin responsabilidad para "EL PATRON".',
    },
    {
      text:
        "DECIMO PRIMERA: " +
        '"LAS PARTES" se obligan a no divulgar informacion confidencial; su incumplimiento generara responsabilidad por danos y perjuicios y podra motivar la terminacion de la relacion laboral.',
    },
    {
      text:
        "DECIMO SEGUNDA: " +
        '"LAS PARTES" declaran conocer obligaciones de los articulos 132 y 134 de la LFT; su violacion sera causa de rescision con consecuencias legales.',
    },
    {
      text:
        "DECIMO TERCERA: " +
        '"EL PATRON" podra rescindir la relacion de trabajo si el trabajador incumple codigo de conducta, reglamento interno de trabajo y politicas de inocuidad.',
    },
    {
      segments: [
        seg(
          `Una vez leido el presente contrato y conociendo LAS PARTES su contenido y alcance legal, lo firman por duplicado al margen y al calce en Las Palmas, Nayarit, en fecha `,
        ),
        seg(today, true),
        seg(`.`),
      ],
    },
    { signatures: true },
    { heading: "DATOS COMPLEMENTARIOS" },
    {
      segments: [seg("NOMBRE DEL TRABAJADOR: "), seg(fullName, true)],
    },
    {
      segments: [seg("NSS: "), seg(nss, true)],
    },
    {
      segments: [
        seg("NOMBRE DEL BENEFICIARIO: "),
        seg(
          employee.emergencyContact ||
            "_____________________________________________________",
          true,
        ),
      ],
    },
    {
      segments: [
        seg("PARENTESCO: "),
        seg(
          employee.emergencyRelationship ||
            "__________________________________________________________________",
          true,
        ),
      ],
    },
    {
      segments: [
        seg("NUMERO EN CASO DE EMERGENCIA: "),
        seg(emergencyPhone, true),
      ],
    },
    { heading: "AVISO DE PRIVACIDAD" },
    {
      text: "Con fundamento en los articulos 15 y 16 de la Ley Federal de Proteccion de Datos Personales en Posesion de Particulares, SPLENDID FARMS S.P.R. DE R.L. informa que es responsable del tratamiento de sus datos personales para procesos de contratacion, identificacion, nomina, cumplimiento patronal, prestaciones y demas obligaciones legales aplicables.",
    },
    {
      text: "El titular podra ejercer derechos de Acceso, Rectificacion, Cancelacion y Oposicion en terminos de la Ley. Para ello, debera presentar su solicitud ante el Departamento de Contabilidad, responsable de la guarda de sus datos personales.",
    },
    {
      text: "He leido el presente aviso y otorgo mi consentimiento para el tratamiento de mis datos en los terminos del mismo.",
    },
    {
      text: "He leido el presente aviso y NO otorgo mi consentimiento para el tratamiento de mis datos en los terminos del mismo.",
    },
    { privacidadSign: true },
  ];
};

const buildContractBody = (contract) => {
  if (isEmpacadorContract(contract)) {
    return buildEmpacadorDestajoBody(contract);
  }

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
      segments: [
        seg(
          `Contrato individual de trabajo que celebran por una parte SPLENDID FARMS S.A. DE C.V., representada en este acto por su Representante Legal, a quien en lo sucesivo se le denominará "EL PATRÓN", y por la otra parte el(la) C. `,
        ),
        seg(fullName, true),
        seg(
          `, a quien en lo sucesivo se le denominará "EL TRABAJADOR", al tenor de las siguientes declaraciones y cláusulas:`,
        ),
      ],
    },
    { heading: "DECLARACIONES" },
    {
      segments: [
        seg(
          `I. Declara EL TRABAJADOR llamarse como ha quedado escrito, contar con CURP `,
        ),
        seg(curp, true),
        seg(`, RFC `),
        seg(rfc, true),
        seg(` y NSS `),
        seg(nss, true),
        seg(
          `, ser mexicano(a) y manifestar bajo protesta de decir verdad que cuenta con los conocimientos, aptitudes y experiencia necesarios para desempeñar el puesto que se le encomienda.`,
        ),
      ],
    },
    {
      text: `II. Declara EL PATRÓN ser una empresa legalmente constituida conforme a las leyes mexicanas y requerir los servicios de EL TRABAJADOR para el desempeño de las labores propias del puesto contratado.`,
    },
    { heading: "CLÁUSULAS" },
    {
      segments: [
        seg(
          `PRIMERA — OBJETO. EL TRABAJADOR se obliga a prestar sus servicios personales subordinados a EL PATRÓN desempeñando el puesto de "`,
        ),
        seg(position, true),
        seg(`" adscrito al área/departamento de "`),
        seg(department, true),
        seg(`", con lugar de prestación de servicios en "`),
        seg(workLocation, true),
        seg(`".`),
      ],
    },
    {
      segments: [
        seg(
          `SEGUNDA — DURACIÓN. El presente contrato es ${contractTypeLabel(contract.contractType).toLowerCase()}, iniciando su vigencia el `,
        ),
        seg(startDate, true),
        seg(` y concluyendo el `),
        seg(endDate, true),
        seg(`.`),
      ],
    },
    {
      segments: [
        seg(
          `TERCERA — JORNADA. EL TRABAJADOR cumplirá una jornada laboral de `,
        ),
        seg(weeklyHours, true),
        seg(
          ` horas semanales, conforme al horario que le indique EL PATRÓN, respetando los días de descanso establecidos por la Ley Federal del Trabajo.`,
        ),
      ],
    },
    {
      segments: [
        seg(
          `CUARTA — SALARIO. EL PATRÓN se obliga a pagar a EL TRABAJADOR un salario de `,
        ),
        seg(salary, true),
        seg(` con periodicidad `),
        seg(paymentFreq, true),
        seg(
          `, mediante transferencia electrónica o el medio que ambas partes acuerden, descontando las retenciones legales aplicables.`,
        ),
      ],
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
      segments: [
        seg(
          `Leído que fue el presente contrato y enteradas las partes de su contenido y alcance legal, lo firman por duplicado en la fecha `,
        ),
        seg(today, true),
        seg(`.`),
      ],
    },
    { signatures: true },
  ].filter(Boolean);
};

// ─────────────────────────────────────────────────────────────────
// PDF (react-pdf)
// ─────────────────────────────────────────────────────────────────
const pdfStyles = StyleSheet.create({
  page: {
    paddingTop: 28,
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
    alignItems: "center",
    borderBottom: "1pt solid #2563eb",
    paddingBottom: 10,
    marginBottom: 18,
  },
  brandWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    maxWidth: "62%",
  },
  logoBox: {
    width: 56,
    height: 56,
    border: "1pt solid #dbeafe",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "#ffffff",
  },
  logo: {
    width: 50,
    height: 50,
    objectFit: "contain",
  },
  brandTextWrap: { flexShrink: 1 },
  brand: { fontSize: 13, fontWeight: 700, color: "#2563eb" },
  brandSub: { fontSize: 8, color: "#64748b", marginTop: 1 },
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
  signatureBox: { width: "31%", alignItems: "center" },
  signatureImageWrap: {
    width: "100%",
    height: 90,
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: 2,
  },
  signatureImage: {
    width: 252,
    height: 80,
    objectFit: "contain",
  },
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
  const { logoUrl, name: enterpriseName } = getEnterpriseBranding(contract);
  const logoSource = contract.enterpriseLogoData || logoUrl;
  const patronSignatureSource =
    contract.patronSignatureData || PATRON_SIGNATURE_PATH;
  const testigoSignatureSource =
    contract.testigoSignatureData || TESTIGO_SIGNATURE_PATH;

  return (
    <Document
      title={`Contrato ${contract.code}`}
      author='SENTINEL'
      subject={`Contrato individual de trabajo · ${fullName}`}
    >
      <Page size='LETTER' style={pdfStyles.page}>
        <View style={pdfStyles.header}>
          <View style={pdfStyles.brandWrap}>
            {logoSource ? (
              <View style={pdfStyles.logoBox}>
                <Image src={logoSource} style={pdfStyles.logo} />
              </View>
            ) : null}
            <View style={pdfStyles.brandTextWrap}>
              <Text style={pdfStyles.brand}>{enterpriseName}</Text>
              <Text style={pdfStyles.brandSub}>
                Contrato individual de trabajo
              </Text>
            </View>
          </View>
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
              <Text
                key={i}
                style={pdfStyles.heading}
                break={b.heading === "DATOS COMPLEMENTARIOS"}
              >
                {b.heading}
              </Text>
            );
          if (b.privacidadSign) {
            return (
              <View key={i} style={{ marginTop: 20, marginBottom: 8 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    marginBottom: 14,
                  }}
                >
                  <Text style={{ fontSize: 9, color: "#1f2937" }}>Nombre</Text>
                  <View
                    style={{
                      flex: 1,
                      borderBottom: "1pt solid #111827",
                      marginLeft: 4,
                      marginRight: 4,
                      marginBottom: 2,
                    }}
                  />
                  <Text style={{ fontSize: 9, color: "#1f2937" }}>y</Text>
                  <View
                    style={{
                      flex: 1,
                      borderBottom: "1pt solid #111827",
                      marginLeft: 4,
                      marginRight: 4,
                      marginBottom: 2,
                    }}
                  />
                  <Text style={{ fontSize: 9, color: "#1f2937" }}>Firma:</Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                  }}
                >
                  <Text style={{ fontSize: 9, color: "#1f2937" }}>Fecha:</Text>
                  <View
                    style={{
                      flex: 1,
                      borderBottom: "1pt solid #111827",
                      marginLeft: 4,
                      marginBottom: 2,
                    }}
                  />
                </View>
              </View>
            );
          }
          if (b.signatures) {
            return (
              <View key={i} style={pdfStyles.signaturesRow} wrap={false}>
                <View style={pdfStyles.signatureBox}>
                  <View style={pdfStyles.signatureImageWrap}>
                    {patronSignatureSource ? (
                      <Image
                        src={patronSignatureSource}
                        style={pdfStyles.signatureImage}
                      />
                    ) : null}
                  </View>
                  <View style={pdfStyles.signatureLine} />
                  <Text style={pdfStyles.signatureLabel}>EL PATRÓN</Text>
                  <Text style={pdfStyles.signatureLabel}>
                    SPLENDID FARMS S.A. DE C.V.
                  </Text>
                </View>
                <View style={pdfStyles.signatureBox}>
                  <View style={pdfStyles.signatureImageWrap} />
                  <View style={pdfStyles.signatureLine} />
                  <Text style={pdfStyles.signatureLabel}>EL TRABAJADOR</Text>
                  <Text style={pdfStyles.signatureLabel}>{fullName}</Text>
                </View>
                <View style={pdfStyles.signatureBox}>
                  <View style={pdfStyles.signatureImageWrap}>
                    {testigoSignatureSource ? (
                      <Image
                        src={testigoSignatureSource}
                        style={pdfStyles.signatureImage}
                      />
                    ) : null}
                  </View>
                  <View style={pdfStyles.signatureLine} />
                  <Text style={pdfStyles.signatureLabel}>TESTIGO</Text>
                  <Text style={pdfStyles.signatureLabel}>ISAMARA OCHOA</Text>
                </View>
              </View>
            );
          }
          return (
            <Text key={i} style={pdfStyles.paragraph}>
              {b.segments
                ? b.segments.map((s, j) => (
                    <Text
                      key={j}
                      style={s.b ? { fontFamily: "Helvetica-Bold" } : {}}
                    >
                      {s.t}
                    </Text>
                  ))
                : b.text}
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
  const [enterpriseLogoData, patronSignatureData, testigoSignatureData] =
    await Promise.all([
      contract?.enterpriseLogoData
        ? Promise.resolve(contract.enterpriseLogoData)
        : loadImageDataUrl(getEnterpriseBranding(contract).logoUrl),
      loadImageDataUrl(PATRON_SIGNATURE_PATH),
      loadImageDataUrl(TESTIGO_SIGNATURE_PATH),
    ]);

  const printable = {
    ...contract,
    ...(enterpriseLogoData ? { enterpriseLogoData } : {}),
    ...(patronSignatureData ? { patronSignatureData } : {}),
    ...(testigoSignatureData ? { testigoSignatureData } : {}),
  };

  if (contract?.enterpriseLogoData) {
    const blob = await pdf(<ContractPdfDoc contract={printable} />).toBlob();
    saveAs(blob, `${contract.code}_v${contract.version}.pdf`);
    return;
  }

  const blob = await pdf(<ContractPdfDoc contract={printable} />).toBlob();
  saveAs(blob, `${contract.code}_v${contract.version}.pdf`);
};

// ─────────────────────────────────────────────────────────────────
// DOCX (docx)
// ─────────────────────────────────────────────────────────────────
export const downloadContractDocx = async (contract) => {
  const blocks = buildContractBody(contract);
  const fullName =
    contract.snapshotFullName || contract.employee?.fullName || "—";
  const { logoUrl, name: enterpriseName } = getEnterpriseBranding(contract);
  const logoImage = await loadImageBuffer(logoUrl);
  const logoBytes = logoImage?.bytes || null;

  const children = [];

  // Encabezado
  children.push(
    ...(logoBytes
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
            children: [
              new ImageRun({
                data: logoBytes,
                transformation: { width: 190, height: 74 },
              }),
            ],
          }),
        ]
      : []),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: enterpriseName,
          bold: true,
          size: 24,
          color: "2563EB",
        }),
      ],
    }),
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
    } else if (b.privacidadSign) {
      children.push(
        new Paragraph({ text: "" }),
        new Paragraph({
          spacing: { after: 200 },
          children: [
            new TextRun({ text: "Nombre ", size: 22 }),
            new TextRun({ text: "_________________________ ", size: 22 }),
            new TextRun({ text: "y ", size: 22 }),
            new TextRun({ text: "_________________________ ", size: 22 }),
            new TextRun({ text: "Firma: ", size: 22 }),
            new TextRun({ text: "_________________________", size: 22 }),
          ],
        }),
        new Paragraph({
          spacing: { after: 160 },
          children: [
            new TextRun({ text: "Fecha: ", size: 22 }),
            new TextRun({ text: "_______________________________", size: 22 }),
          ],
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
    } else if (b.segments) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 160 },
          children: b.segments.map(
            (s) => new TextRun({ text: s.t, size: 22, bold: !!s.b }),
          ),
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
