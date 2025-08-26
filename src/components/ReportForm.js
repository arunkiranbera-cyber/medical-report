// src/components/ReportForm.jsx
import React, { useRef, useState } from "react";
import {
  Form,
  Input,
  InputNumber,
  Button,
  Card,
  Select,
  Divider,
  DatePicker,
  message,
} from "antd";
import html2pdf from "html2pdf.js";
import dayjs from "dayjs";

const { Option } = Select;

const CBC_PARAMS = [
  { name: "Haemoglobin (HB%)", normal: "13–18", unit: "g/dl" },
  { name: "RBC Count", normal: "3.5–6.0", unit: "million/cu mm" },
  { name: "Total WBC Count", normal: "5,000–10,000", unit: "cu/mm" },
  { name: "Neutrophil", normal: "40–70", unit: "%" },
  { name: "Lymphocyte", normal: "20–40", unit: "%" },
  { name: "Eosinophil", normal: "01–06", unit: "%" },
  { name: "Monocyte", normal: "02–08", unit: "%" },
  { name: "Basophil", normal: "00–01", unit: "%" },
  { name: "Platelet Count", normal: "1,50,000–4,00,000", unit: "cu/mm" },
  { name: "ESR (1st hour)", normal: "Male: 05–15, Female: 05–20", unit: "mm/hr" },
  { name: "PCV", normal: "33–54", unit: "%" },
  { name: "MCV", normal: "80–100", unit: "fl" },
  { name: "MCH", normal: "26–34", unit: "pg" },
  { name: "MCHC", normal: "31.5–36", unit: "g/dl" },
];

const LFT_PARAMS = [
  { name: "SERUM BILIRUBIN (TOTAL)", normal: "Adults: 0–2.0", unit: "mg/dl" },
  { name: "SERUM BILIRUBIN (DIRECT)", normal: "0–0.2", unit: "mg/dl" },
  { name: "SERUM BILIRUBIN (INDIRECT)", normal: "0.2–0.8", unit: "mg/dl" },
  { name: "SGOT (AST)", normal: "< 45", unit: "U/L" },
  { name: "SGPT (ALT)", normal: "< 45", unit: "U/L" },
  { name: "SERUM ALKALINE PHOSPHATASE", normal: "M: 53–141 / F: 42–98", unit: "IU/L" },
  { name: "SERUM PROTEIN", normal: "6.0–8.3", unit: "g/dl" },
  { name: "SERUM ALBUMIN", normal: "3.2–5", unit: "g/dl" },
  { name: "GLOBULIN", normal: "2.3–3.4", unit: "g/dl" },
  { name: "A/G RATIO", normal: "1.0–2.2", unit: "" },
];

const ABO_RH_PARAMS = [
  { name: "ABO", normal: "A / B / AB / O", unit: "" },
  { name: "RH (ANTI–D)", normal: "Positive / Negative", unit: "" },
];

const ACR_PARAMS = [
  { name: "URINE MICROALBUMIN", normal: "", unit: "mg/L", method: "Turbidimetric" },
  { name: "URINARY CREATININE", normal: "", unit: "mg/dl", method: "Mod. Jaffe’s Kinetic" },
  {
    name: "URINE ACR (ALBUMIN & CREATININE RATIO)",
    normal: "Normal: <30, Microalbuminuria: 30–300, Clinical Albuminuria: >300",
    unit: "mg/g",
    method: ""
  },
];

const URINE_RE_ME_PARAMS = [
  // PHYSICAL EXAMINATION
  { name: "Volume", normal: "", unit: "ML" },
  { name: "Colour", normal: "Pale yellow", unit: "" },
  { name: "pH", normal: "5.0-8.0", unit: "" },
  { name: "Specific Gravity", normal: "1.001-1.030", unit: "" },
  { name: "Transparency", normal: "Clear", unit: "" },
  { name: "Sediment", normal: "Nil", unit: "" },

  // CHEMICAL EXAMINATION
  { name: "Proteins", normal: "Nil", unit: "" },
  { name: "Glucose", normal: "Nil", unit: "" },
  { name: "Ketones", normal: "Nil", unit: "" },
  { name: "Bilirubin", normal: "Nil", unit: "" },
  { name: "Urobilinogen", normal: "Nil", unit: "" },
  { name: "Nitrite", normal: "Nil", unit: "" },
  { name: "Bile Saly", normal: "Nil", unit: "" },
  { name: "Bile Pigment", normal: "Nil", unit: "" },

  // MICROSCOPY EXAMINATION
  { name: "R.B.C.", normal: "Nil", unit: "" },
  { name: "Pus Cells", normal: "0-2/H.P.F", unit: "" },
  { name: "Epithelial Cells", normal: "Few", unit: "" },
  { name: "Cast", normal: "Nil", unit: "" },
  { name: "Crystal", normal: "Nil", unit: "" },
  { name: "Bacteria", normal: "Nil", unit: "" },
  { name: "Yeast Cell", normal: "Nil", unit: "" },
  { name: "Other Findings", normal: "Nil", unit: "" },
];
const AEC_PARAMS = [
  {
    name: "AEC (Absolute Eosinophil Count)",
    normal: "0–500",
    unit: "Cells / MoL",
    method: "Calculated using % Eosinophils × Total WBC Count",
  },
];

const TEST_TYPES = {
  CBC: CBC_PARAMS,
  LFT: LFT_PARAMS,
  ABO_RH: ABO_RH_PARAMS,
  ACR: ACR_PARAMS,
  URINE_RE_ME: URINE_RE_ME_PARAMS,
   AEC: AEC_PARAMS,
};

const REFER_OPTIONS = [
  "DR.S.HEMRAM, MD",
  "DR. S.S.SENAPATI",
  "DR. K.K.CHATIYAL",
  "DR. T. KUMAR, MS",
  "DR. S. SANTRA, MS",
  "DR. G.S. MAHAPATRA, MD",
  "DR. S. SAIKH, MBBS WBUHS",
  "SELF",
];

const ReportForm = () => {
  const [form] = Form.useForm();
  const pdfRef = useRef();
  const [selectedTest, setSelectedTest] = useState(null);
  const [testFields, setTestFields] = useState([]);

  const handleTestTypeChange = (value) => {
    setSelectedTest(value);
    const newFields = TEST_TYPES[value].map((param) => ({
      name: ["testValues", param.name],
      value: null,
    }));
    form.setFields(newFields);
    setTestFields(TEST_TYPES[value]);
  };

  const handleGeneratePDF = async () => {
    try {
      const values = await form.validateFields();
      const tbody = document.getElementById("pdfTableBody");
      tbody.innerHTML = "";

      TEST_TYPES[selectedTest].forEach((param) => {
        const val = values.testValues?.[param.name];
        if (val !== undefined) {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${param.name}</td>
            <td>${val}</td>
            <td>${param.normal || "-"}</td>
            <td>${param.unit}</td>
            <td>${param.method || "Microscopy & Cell Counter"}</td>
          `;
          tbody.appendChild(tr);
        }
      });

      document.getElementById("pdfName").textContent = values.patientName;
      document.getElementById("pdfAgeGender").textContent = `${values.age} Year / ${values.gender}`;
      document.getElementById("pdfPatientId").textContent = values.patientId;
      document.getElementById("pdfReferBy").textContent = values.referBy;
      document.getElementById("pdfRegNo").textContent = values.regNo;
      document.getElementById("pdfCollectedOn").textContent = dayjs(values.collectedOn).format("DD/MM/YYYY hh:mm A");
      document.getElementById("pdfReportedOn").textContent = dayjs(values.reportedOn).format("DD/MM/YYYY hh:mm A");
      document.getElementById("pdfReferralCode").textContent = values.referralCode;

      html2pdf()
        .from(pdfRef.current)
        .set({
          margin: 10,
          filename: `${values.patientName}_report.pdf`,
          html2canvas: { scale: 2 },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .save();
    } catch (err) {
      message.error("Please fill all required fields.");
    }
  };

  return (
    <>
      <Card title="Patient Report Form" style={{ maxWidth: 800, margin: "auto" }}>
        <Form form={form} layout="vertical">
          <Form.Item name="patientName" label="Patient Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="age" label="Age" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="gender" label="Gender">
            <Select>
              <Option value="Male">Male</Option>
              <Option value="Female">Female</Option>
            </Select>
          </Form.Item>
          <Form.Item name="patientId" label="Patient ID" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="referBy" label="Refer By" rules={[{ required: true }]}>
            <Select
              showSearch
              allowClear
              placeholder="Select or type refer name"
              optionFilterProp="children"
              filterOption={(input, option) =>
                option?.children?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {REFER_OPTIONS.map((item) => (
                <Option key={item} value={item}>
                  {item}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="regNo" label="Reg No" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="collectedOn" label="Collected On" rules={[{ required: true }]}>
            <DatePicker showTime style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="reportedOn" label="Reported On" rules={[{ required: true }]}>
            <DatePicker showTime style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="referralCode" label="Referral Code">
            <Input />
          </Form.Item>

          <Divider>Select Test Type</Divider>
          <Form.Item name="testType" label="Test Type" rules={[{ required: true }]}>
            <Select placeholder="Select a test" onChange={handleTestTypeChange}>
              {Object.keys(TEST_TYPES).map((test) => (
                <Option key={test} value={test}>
                  {test}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {selectedTest && (
            <>
              <Divider>Test Values</Divider>
              {testFields.map((param, idx) => (
                <Form.Item
                  key={idx}
                  name={["testValues", param.name]}
                  label={`${param.name} (${param.unit})`}
                  rules={[{ required: true, message: `${param.name} is required` }]}
                >
                  <Input />
                </Form.Item>
              ))}
            </>
          )}

          <Form.Item>
            <Button type="primary" onClick={handleGeneratePDF}>
              Generate PDF
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* PDF Layout */}
      <div style={{ display: "none" }}>
        <div ref={pdfRef} style={{ fontFamily: "Arial", padding: 20 }}>
          <div style={{ textAlign: "center" }}>
            {/* <h2 style={{ margin: 0 }}>RADHAGOBINDA DIAGNOSTIC CENTRE</h2> */}
            {/* <p style={{ fontSize: 12 }}>
              New Hospital Road, Gopiballavpur, Jhargram | Ph: 9835923644 |
              radhagobindadiagnostic2024@gmail.com
            </p> */}
            {/* <p style={{ fontSize: 12 }}>Timing: 7:30 A.M to 7:30 P.M</p> */}
            <hr />
          </div>

          <table style={{ width: "100%", fontSize: 12, marginBottom: 10 }}>
            <tbody>
              <tr>
                <td>
                  <strong>Name:</strong> <span id="pdfName"></span>
                </td>
                <td>
                  <strong>Age/Gender:</strong> <span id="pdfAgeGender"></span>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Patient ID:</strong> <span id="pdfPatientId"></span>
                </td>
                <td>
                  <strong>Refer By:</strong> <span id="pdfReferBy"></span>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Reg No:</strong> <span id="pdfRegNo"></span>
                </td>
                <td>
                  <strong>Collected:</strong> <span id="pdfCollectedOn"></span>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Reported:</strong> <span id="pdfReportedOn"></span>
                </td>
                <td>
                  <strong>Referral Code:</strong> <span id="pdfReferralCode"></span>
                </td>
              </tr>
            </tbody>
          </table>

          {(selectedTest === "CBC" ||
            selectedTest === "ABO_RH" ||
            selectedTest === "AEC") && (
            <>
              <h4 style={{ borderBottom: "1px solid #333" }}>DEPARTMENT OF HAEMATOLOGY</h4>
              <p>
                <strong>Sample Type:</strong> Whole Blood
              </p>
            </>
          )}

          {selectedTest === "LFT" && (
            <>
              <h4 style={{ borderBottom: "1px solid #333" }}>DEPARTMENT OF BIOCHEMISTRY</h4>
              <p>
                <strong>Sample Type:</strong> Serum
              </p>
            </>
          )}
          {selectedTest === "ACR" && (
            <>
              <h4 style={{ borderBottom: "1px solid #333" }}>DEPARTMENT OF BIOCHEMISTRY</h4>
              <p>
                <strong>Sample Type:</strong> Urine
              </p>
            </>
          )}
          {selectedTest === "URINE_RE_ME" && (
            <>
              <h4 style={{ borderBottom: "1px solid #333" }}>
                DEPARTMENT OF CLINICAL PATHOLOGY
              </h4>
              <p>
                <strong>Sample Type:</strong> Urine
              </p>
            </>
          )}

          <table
            border="1"
            cellPadding="4"
            cellSpacing="0"
            style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}
          >
            <thead style={{ background: "#eee" }}>
              <tr>
                <th>TEST</th>
                <th>RESULT</th>
                <th>NORMAL RANGE</th>
                <th>UNIT</th>
                <th>METHOD</th>
              </tr>
            </thead>
            <tbody id="pdfTableBody"></tbody>
          </table>

          {selectedTest === "URINE_RE_ME" && (
            <p style={{ fontSize: 12, marginTop: 30 }}>
              This test includes physical, chemical and microscopic urine examination using Dipstick
              & Microscopy methods.
            </p>
          )}

          <p style={{ fontSize: 10, textAlign: "center", marginTop: 40 }}>
            <i>This Report Not Applicable For Medico-legal Purpose.</i>
          </p>
        </div>
      </div>
    </>
  );
};

export default ReportForm;
