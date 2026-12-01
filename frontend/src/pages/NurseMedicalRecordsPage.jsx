import { useEffect, useState } from "react";
import NurseMedicalRecordsHeader from "../components/NurseMedicalRecordsHeader";
import NurseMedicalRecordsForm from "../components/NurseMedicalRecordsForm";
import "../NurseMedicalRecords.css";

// WBS 2.1.1 – Record Patient Medical Information
// Default Nurse Medical Records screen only records patient medical information.
function NurseMedicalRecordsPage() {

    // Backend API URL
    const API_URL = "http://localhost:3000/medical-records";

    // WBS 2.1.1 – Record Patient Medical Information
    // Optional record ID lets the nurse update an existing medical record.
    const [recordId, setRecordId] = useState(null);

    // WBS 2.1.1 – Record Patient Medical Information
    // Existing patients are loaded for the nurse recording form.
    const [patients, setPatients] = useState([]);
    const [isLoadingPatients, setIsLoadingPatients] = useState(false);

    // State para sa Patient ID
    const [patientId, setPatientId] = useState("");

    // State para sa form fields
    const [formData, setFormData] = useState({
        visit_date: "",
        blood_pressure: "",
        temperature: "",
        weight: "",
        height: "",
        symptoms: "",
        diagnosis: "",
        treatment: "",
        notes: ""
    });

    // State para sa success at error messages
    const [message, setMessage] = useState("");

    // WBS 2.1.1 – Record Patient Medical Information
    // Uses the protected nurse endpoint and sends the login cookie.
    const fetchPatients = async () => {
        try {
            setIsLoadingPatients(true);
            setMessage("");

            const response = await fetch(`${API_URL}/patients`, {
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load patients."
                );
            }

            setPatients(Array.isArray(data) ? data : []);

        } catch (error) {
            setMessage(error.message);
            setPatients([]);

        } finally {
            setIsLoadingPatients(false);
        }
    };

    // Kunin ang patients kapag binuksan ang page
    useEffect(() => {
        fetchPatients();
    }, []);

    // Kunin ang changes sa form inputs
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    // I-clear ang form fields
    const clearForm = () => {
        setPatientId("");
        setRecordId(null);

        setFormData({
            visit_date: "",
            blood_pressure: "",
            temperature: "",
            weight: "",
            height: "",
            symptoms: "",
            diagnosis: "",
            treatment: "",
            notes: ""
        });
    };

    // WBS 2.1.1 – Record Patient Medical Information
    // Saves a new record or updates an existing record when a Record ID is entered.
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!patientId) {
            setMessage("Please select a patient.");
            return;
        }

        const url = recordId
            ? `${API_URL}/update/${recordId}`
            : `${API_URL}/add`;

        const method = recordId ? "PUT" : "POST";

        const requestData = recordId
            ? formData
            : {
                patient_id: Number(patientId),
                ...formData
            };

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(requestData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to save medical record."
                );
            }

            setMessage(
                recordId
                    ? "Medical record updated successfully!"
                    : "Medical record saved successfully!"
            );
            clearForm();

        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="nurse-medical-container">

            {/* Header */}
            <NurseMedicalRecordsHeader />

            {/* Success or Error Message */}
            {message && (
                <p className="medical-message">
                    {message}
                </p>
            )}

            {/* WBS 2.1.1 – Record Patient Medical Information */}
            <NurseMedicalRecordsForm
                patientId={patientId}
                setPatientId={setPatientId}
                recordId={recordId}
                setRecordId={setRecordId}
                patients={patients}
                isLoadingPatients={isLoadingPatients}
                formData={formData}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                clearForm={clearForm}
                allowRecordIdInput={true}
            />

        </div>
    );
}

export default NurseMedicalRecordsPage;
