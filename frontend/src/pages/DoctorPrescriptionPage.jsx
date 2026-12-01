
import { useEffect, useState } from "react";
import "../DoctorPrescription.css";

// WBS 1.3.1 – Generate Digital Medicine Receipt
// All generation calls go to the protected doctor prescription API.
const PRESCRIPTION_API_URL = "http://localhost:3000/prescriptions";

// WBS 1.3.1 – Generate Digital Medicine Receipt
// One simple helper sends the session cookie and reads clear error messages.
const doctorPrescriptionRequest = async (path, options = {}) => {

    let response;

    try {
        response = await fetch(
            PRESCRIPTION_API_URL + path,
            {
                ...options,
                credentials: "include"
            }
        );
    } catch {
        throw new Error("Unable to connect to the prescription API.");
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Unable to complete the request.");
    }

    return data;
};

function DoctorPrescriptionPage() {

    const [patientId, setPatientId] = useState("");
    const [receipt, setReceipt] = useState(null);
    const [message, setMessage] = useState("");

    // WBS 1.3.1 – Generate Digital Medicine Receipt
    const [patients, setPatients] = useState([]);
    const [selectedPatientId, setSelectedPatientId] = useState("");
    const [previewReceipt, setPreviewReceipt] = useState(null);
    const [generatedReceiptNumber, setGeneratedReceiptNumber] = useState("");
    const [generateMessage, setGenerateMessage] = useState("");
    const [generateMessageType, setGenerateMessageType] = useState("");
    const [loadingPatients, setLoadingPatients] = useState(true);
    const [reviewing, setReviewing] = useState(false);
    const [generating, setGenerating] = useState(false);

    // WBS 1.3.1 – Generate Digital Medicine Receipt
    // Load patients with prescriptions when the page opens.
    useEffect(() => {
        doctorPrescriptionRequest("/doctor/patients")
            .then((rows) => {
                setPatients(Array.isArray(rows) ? rows : []);
            })
            .catch((error) => {
                setGenerateMessage(error.message);
                setGenerateMessageType("error");
            })
            .finally(() => {
                setLoadingPatients(false);
            });
    }, []);

    // WBS 1.3.2 – Display Digital Medicine Receipt
    // Read a saved receipt from the protected doctor endpoint.
    const getReceipt = async () => {

        if (patientId === "") {
            setMessage("Please enter Patient ID.");
            setReceipt(null);
            return;
        }

        setMessage("");

        try {
            const result = await doctorPrescriptionRequest(
                "/doctor/receipts/" + patientId
            );

            setReceipt(result);
            setMessage("");

        } catch (error) {
            setReceipt(null);
            setMessage(error.message);
        }
    };

    // WBS 1.3.1 – Generate Digital Medicine Receipt
    // Show patient and medicine details from the protected doctor preview route.
    const reviewSelectedPatient = async () => {

        if (!selectedPatientId) {
            setPreviewReceipt(null);
            setGenerateMessage("Please select a patient.");
            setGenerateMessageType("error");
            return;
        }

        setReviewing(true);
        setGenerateMessage("");
        setGenerateMessageType("");
        setGeneratedReceiptNumber("");
        setPreviewReceipt(null);

        try {
            const result = await doctorPrescriptionRequest(
                "/doctor/patients/" + selectedPatientId + "/prescriptions"
            );

            setPreviewReceipt(result);
            setGenerateMessage("Patient prescription details loaded.");
            setGenerateMessageType("success");

        } catch (error) {
            setPreviewReceipt(null);
            setGenerateMessage(error.message);
            setGenerateMessageType("error");

        } finally {
            setReviewing(false);
        }
    };

    // WBS 1.3.1 – Generate Digital Medicine Receipt
    // Save the receipt and its medicine items for the selected patient.
    const generateReceipt = async () => {

        if (!selectedPatientId) {
            setGenerateMessage("Please select a patient.");
            setGenerateMessageType("error");
            return;
        }

        if (!previewReceipt) {
            setGenerateMessage("Review the patient's prescription before generating a receipt.");
            setGenerateMessageType("error");
            return;
        }

        setGenerating(true);
        setGenerateMessage("");
        setGenerateMessageType("");

        try {
            const result = await doctorPrescriptionRequest(
                "/doctor/receipts/generate",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        patient_id: Number(selectedPatientId)
                    })
                }
            );

            setGeneratedReceiptNumber(result.receipt_number || "");
            setGenerateMessage(result.message);
            setGenerateMessageType("success");

        } catch (error) {
            setGeneratedReceiptNumber("");
            setGenerateMessage(error.message);
            setGenerateMessageType("error");

        } finally {
            setGenerating(false);
        }
    };

    // WBS 1.3.2 – Display Digital Medicine Receipt
    // Print only the saved receipt container using the print CSS.
    const printReceipt = () => {
        window.print();
    };

    return (

        <div className="doctor-prescription-page">

            <div className="prescription-header">

                <h1>Digital Medicine Receipt</h1>

                <p>
                    Review prescriptions and generate digital medicine receipts.
                </p>

            </div>

            {/* WBS 1.3.1 – Generate Digital Medicine Receipt */}
            <div className="receipt-generate-panel">

                <h2>Generate Digital Medicine Receipt</h2>

                <p className="receipt-generate-intro">
                    Select a patient, review the prescribed medicines,
                    then save the receipt.
                </p>

                <div className="receipt-generate-controls">

                    <label>Select Patient</label>

                    <select
                        value={selectedPatientId}
                        onChange={(event) => {
                            setSelectedPatientId(event.target.value);
                            setPreviewReceipt(null);
                            setGeneratedReceiptNumber("");
                            setGenerateMessage("");
                            setGenerateMessageType("");
                        }}
                    >
                        <option value="">Select Patient</option>

                        {patients.map((patient) => (
                            <option
                                key={patient.patient_id}
                                value={patient.patient_id}
                            >
                                {patient.patient_id} - {patient.first_name}{" "}
                                {patient.middle_name} {patient.last_name}
                            </option>
                        ))}

                    </select>

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={reviewSelectedPatient}
                        disabled={!selectedPatientId || reviewing}
                    >
                        {reviewing ? "Loading..." : "Review Prescription"}
                    </button>

                    <button
                        type="button"
                        onClick={generateReceipt}
                        disabled={!previewReceipt || generating}
                    >
                        {generating ? "Generating..." : "Generate Receipt"}
                    </button>

                </div>

                {loadingPatients && (
                    <p className="receipt-generate-message">
                        Loading patients...
                    </p>
                )}

                {generateMessage && (
                    <p className={"receipt-generate-message " + generateMessageType}>
                        {generateMessage}
                    </p>
                )}

                {generatedReceiptNumber && (
                    <p className="receipt-number">
                        <strong>Receipt Number:</strong>{" "}
                        {generatedReceiptNumber}
                    </p>
                )}

                {previewReceipt && (

                    <div className="receipt-preview">

                        <h3>Patient Information</h3>

                        <p>
                            <strong>Patient ID:</strong>{" "}
                            {previewReceipt.patient.patient_id}
                        </p>

                        <p>
                            <strong>Patient Name:</strong>{" "}
                            {previewReceipt.patient.first_name}{" "}
                            {previewReceipt.patient.middle_name}{" "}
                            {previewReceipt.patient.last_name}
                        </p>

                        <p>
                            <strong>Birth Date:</strong>{" "}
                            {String(previewReceipt.patient.birth_date).slice(0, 10)}
                        </p>

                        <p>
                            <strong>Gender:</strong>{" "}
                            {previewReceipt.patient.gender}
                        </p>

                        <p>
                            <strong>Address:</strong>{" "}
                            {previewReceipt.patient.address}
                        </p>

                        <p>
                            <strong>Contact Number:</strong>{" "}
                            {previewReceipt.patient.contact_number}
                        </p>

                        <h3>Prescribed Medicine Details</h3>

                        <div className="receipt-preview-items">

                            {previewReceipt.prescriptions.map((item) => (
                                <div
                                    key={item.prescription_id}
                                    className="receipt-preview-item"
                                >
                                    <p>
                                        <strong>Medicine Name:</strong>{" "}
                                        {item.medicine_name}
                                    </p>

                                    <p>
                                        <strong>Quantity:</strong>{" "}
                                        {item.quantity}
                                    </p>

                                    <p>
                                        <strong>Prescription Date:</strong>{" "}
                                        {String(item.prescription_date).slice(0, 10)}
                                    </p>
                                </div>
                            ))}

                        </div>

                    </div>
                )}

            </div>

            {/* WBS 1.3.2 – Display Digital Medicine Receipt */}
            <h2>Display Digital Medicine Receipt</h2>

            <div className="prescription-search">

                <label>Patient ID:</label>

                <input
                    type="number"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    placeholder="Enter Patient ID"
                />

                <button onClick={getReceipt}>
                    Display Receipt
                </button>

            </div>

            {message && (
                <p className="receipt-message">
                    {message}
                </p>
            )}

            {/* WBS 1.3.2 – Display Digital Medicine Receipt */}
            {receipt && (

                <div className="receipt-details saved-receipt-print-area">

                    <div className="saved-receipt-paper">

                        <div className="saved-receipt-masthead">

                            <div className="saved-receipt-emblem">
                                MHC
                            </div>

                            <div className="saved-receipt-title">

                                <h2>MUNICIPAL HEALTH CENTER</h2>

                                <h3>DIGITAL MEDICINE RECEIPT</h3>

                                <p>
                                    Official record of prescribed medicine
                                </p>

                            </div>

                        </div>

                        <div className="saved-receipt-reference">

                            <div className="saved-receipt-reference-item">

                                <p className="saved-receipt-label">
                                    Receipt Number
                                </p>

                                <p className="saved-receipt-reference-value">
                                    {receipt.receipt_number}
                                </p>

                            </div>

                            <div className="saved-receipt-reference-item">

                                <p className="saved-receipt-label">
                                    Receipt Date
                                </p>

                                <p className="saved-receipt-reference-value">
                                    {String(receipt.receipt_date).slice(0, 16)}
                                </p>

                            </div>

                        </div>

                        <div className="saved-receipt-section">

                            <h4>Patient Information</h4>

                            <div className="saved-receipt-fields">

                                <div className="saved-receipt-field">

                                    <p className="saved-receipt-label">
                                        Patient ID
                                    </p>

                                    <p className="saved-receipt-value">
                                        {receipt.patient_id}
                                    </p>

                                </div>

                                <div className="saved-receipt-field">

                                    <p className="saved-receipt-label">
                                        Patient Name
                                    </p>

                                    <p className="saved-receipt-value">
                                        {receipt.first_name}{" "}
                                        {receipt.middle_name}{" "}
                                        {receipt.last_name}
                                    </p>

                                </div>

                                <div className="saved-receipt-field">

                                    <p className="saved-receipt-label">
                                        Birth Date
                                    </p>

                                    <p className="saved-receipt-value">
                                        {String(receipt.birth_date).slice(0, 10)}
                                    </p>

                                </div>

                                <div className="saved-receipt-field">

                                    <p className="saved-receipt-label">
                                        Gender
                                    </p>

                                    <p className="saved-receipt-value">
                                        {receipt.gender}
                                    </p>

                                </div>

                                <div className="saved-receipt-field">

                                    <p className="saved-receipt-label">
                                        Address
                                    </p>

                                    <p className="saved-receipt-value">
                                        {receipt.address}
                                    </p>

                                </div>

                                <div className="saved-receipt-field">

                                    <p className="saved-receipt-label">
                                        Contact Number
                                    </p>

                                    <p className="saved-receipt-value">
                                        {receipt.contact_number}
                                    </p>

                                </div>

                            </div>

                        </div>

                        {(receipt.doctor_name || receipt.doctor_id) && (

                            <div className="saved-receipt-section">

                                <h4>Doctor Information</h4>

                                <div className="saved-receipt-fields">

                                    <div className="saved-receipt-field">

                                        <p className="saved-receipt-label">
                                            Doctor ID
                                        </p>

                                        <p className="saved-receipt-value">
                                            {receipt.doctor_id}
                                        </p>

                                    </div>

                                    <div className="saved-receipt-field">

                                        <p className="saved-receipt-label">
                                            Doctor Name
                                        </p>

                                        <p className="saved-receipt-value">
                                            {receipt.doctor_name}
                                        </p>

                                    </div>

                                </div>

                            </div>

                        )}

                        <div className="saved-receipt-section">

                            <h4>Prescribed Medicine Details</h4>

                            <div className="receipt-saved-items">

                                {receipt.items.map((item, index) => (

                                    <div
                                        key={item.item_id}
                                        className="receipt-saved-item"
                                    >

                                        <div className="saved-receipt-item-number">
                                            {index + 1}
                                        </div>

                                        <div className="saved-receipt-item-details">

                                            <p className="saved-receipt-label">
                                                Medicine Name
                                            </p>

                                            <p className="saved-receipt-value">
                                                {item.medicine_name}
                                            </p>

                                            <div className="saved-receipt-item-meta">

                                                <div>

                                                    <p className="saved-receipt-label">
                                                        Quantity
                                                    </p>

                                                    <p className="saved-receipt-value">
                                                        {item.quantity}
                                                    </p>

                                                </div>

                                                <div>

                                                    <p className="saved-receipt-label">
                                                        Prescription Date
                                                    </p>

                                                    <p className="saved-receipt-value">
                                                        {String(item.prescription_date).slice(0, 10)}
                                                    </p>

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        </div>

                        <div className="saved-receipt-footer">

                            <p>
                                This receipt was generated from the saved
                                digital medicine record.
                            </p>

                            <p>
                                Municipal Health Center
                            </p>

                        </div>

                        <div className="saved-receipt-actions">

                            <button
                                type="button"
                                className="print-button receipt-print-button"
                                onClick={printReceipt}
                            >
                                Print Receipt
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );
}

export default DoctorPrescriptionPage;
