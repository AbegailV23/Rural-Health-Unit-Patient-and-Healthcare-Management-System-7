import { useEffect, useState } from "react";
import NurseMedicalRecordsHeader from "../components/NurseMedicalRecordsHeader";
import NurseMedicalRecordsForm from "../components/NurseMedicalRecordsForm";
import NurseMedicalRecordsList from "../components/NurseMedicalRecordsList";
import "../NurseMedicalRecords.css";

// WBS 2.1.1 – Record Patient Medical Information
// Default Nurse Medical Records screen only records patient medical information.
function NurseMedicalRecordsPage() {

    // Backend API URL
    const API_URL = "http://localhost:3000/medical-records";

    // WBS 2.1.1 – Record Patient Medical Information
    // Search, view, and update are opened separately as WBS 2.1.2.
    const [showExistingRecords, setShowExistingRecords] = useState(false);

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

            {showExistingRecords ? (
                <NurseMedicalRecordsExistingView
                    onBack={() => setShowExistingRecords(false)}
                />
            ) : (
                <>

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

                    {/* WBS 2.1.2 is opened on a separate screen. */}
                    <div className="medical-navigation">
                        <button
                            type="button"
                            className="medical-link-btn"
                            onClick={() => setShowExistingRecords(true)}
                        >
                            View and Update Medical Records
                        </button>
                    </div>

                </>
            )}

        </div>
    );
}

// ==========================================
// 2.1.2 VIEW AND UPDATE MEDICAL RECORDS
// ==========================================

function NurseMedicalRecordsExistingView({ onBack }) {

    // Backend API URL
    const API_URL = "http://localhost:3000/medical-records";

    // State para sa medical records list
    const [records, setRecords] = useState([]);

    // Existing patients are loaded for edit mode
    const [patients, setPatients] = useState([]);
    const [isLoadingPatients, setIsLoadingPatients] = useState(false);

    // State para sa Patient ID
    const [patientId, setPatientId] = useState("");

    // State para malaman kung nag-e-edit ng record
    const [recordId, setRecordId] = useState(null);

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

    // State para sa keyword na ise-search (Patient ID o pangalan)
    const [searchKeyword, setSearchKeyword] = useState("");

    // State para sa search results
    const [searchResults, setSearchResults] = useState([]);

    // State para malaman kung nakapag-search na
    const [hasSearched, setHasSearched] = useState(false);

    // State para malaman kung nagse-search pa
    const [isSearching, setIsSearching] = useState(false);

    // Kunin ang lahat ng medical records mula sa backend
    const fetchRecords = async () => {
        try {
            const response = await fetch(`${API_URL}/all`, {
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Failed to load medical records.");
            }

            const data = await response.json();

            setRecords(data);
            return true;

        } catch (error) {
            setMessage(error.message);
            return false;
        }
    };

    // Kunin ang patients para sa edit mode
    const fetchPatients = async () => {
        try {
            setIsLoadingPatients(true);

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

    // Kunin ang records at patients kapag binuksan ang screen
    useEffect(() => {
        fetchRecords();
        fetchPatients();
    }, []);

    // Hanapin ang patients gamit ang ID o pangalan, then kunin ang kanilang records
    const fetchPatientRecords = async (keyword, showMessage = true) => {
        try {
            if (showMessage) {
                setMessage("");
            }

            const response = await fetch(
                `${API_URL}/search?keyword=${encodeURIComponent(keyword)}`,
                {
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to search patients."
                );
            }

            const patients = Array.isArray(data) ? data : [];

            if (patients.length === 0) {
                setSearchResults([]);
                setHasSearched(true);

                if (showMessage) {
                    setMessage("No matching patients found.");
                }

                return true;
            }

            const matchedRecords = [];

            for (const patient of patients) {
                const recordsResponse = await fetch(
                    `${API_URL}/patient/${patient.patient_id}`,
                    {
                        credentials: "include"
                    }
                );

                const recordsData = await recordsResponse.json();

                if (!recordsResponse.ok) {
                    throw new Error(
                        recordsData.message ||
                        "Failed to retrieve medical records."
                    );
                }

                if (Array.isArray(recordsData)) {
                    for (const record of recordsData) {
                        matchedRecords.push(record);
                    }
                }
            }

            matchedRecords.sort(function (a, b) {
                if (a.visit_date > b.visit_date) {
                    return -1;
                }

                if (a.visit_date < b.visit_date) {
                    return 1;
                }

                return 0;
            });

            setSearchResults(matchedRecords);
            setHasSearched(true);

            if (showMessage) {
                setMessage(
                    matchedRecords.length === 0
                        ? "No medical records found for matching patient."
                        : `${matchedRecords.length} medical record(s) found.`
                );
            }

            return true;

        } catch (error) {
            setMessage(error.message);
            setSearchResults([]);
            setHasSearched(true);
            return false;
        }
    };

    // Hanapin ang medical records gamit ang Patient ID o pangalan
    const handleSearchPatient = async (e) => {
        e.preventDefault();

        if (!searchKeyword.trim()) {
            setMessage("Please enter Patient ID or patient name.");
            return;
        }

        try {
            setIsSearching(true);
            await fetchPatientRecords(searchKeyword.trim());

        } finally {
            setIsSearching(false);
        }
    };

    // I-clear ang search fields at results
    const handleClearSearch = () => {
        setSearchKeyword("");
        setSearchResults([]);
        setHasSearched(false);
        setMessage("");
    };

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

    // I-save ang updated medical record
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!recordId) {
            setMessage("Please select a record to edit.");
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/update/${recordId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update medical record."
                );
            }

            clearForm();

            let refreshSucceeded;

            if (hasSearched && searchKeyword.trim()) {
                refreshSucceeded = await fetchPatientRecords(
                    searchKeyword.trim(),
                    false
                );
            } else {
                refreshSucceeded = await fetchRecords();
            }

            if (refreshSucceeded) {
                setMessage("Medical record updated successfully!");
            }

        } catch (error) {
            setMessage(error.message);
        }
    };

    // Piliin ang medical record na gustong i-edit
    const handleEdit = (record) => {
        setRecordId(record.record_id);
        setPatientId(record.patient_id);

        setFormData({
            visit_date: record.visit_date
                ? String(record.visit_date).slice(0, 10)
                : "",
            blood_pressure: record.blood_pressure || "",
            temperature: record.temperature || "",
            weight: record.weight || "",
            height: record.height || "",
            symptoms: record.symptoms || "",
            diagnosis: record.diagnosis || "",
            treatment: record.treatment || "",
            notes: record.notes || ""
        });

        setMessage("Editing medical record #" + record.record_id);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    return (
        <>

            <div className="medical-navigation">
                <button
                    type="button"
                    className="medical-link-btn"
                    onClick={onBack}
                >
                    Back to Add Medical Record
                </button>
            </div>

            {/* 2.1.2 SEARCH PATIENT MEDICAL RECORDS */}
            <div className="medical-search-container">

                <h3>Search Patient Medical Records</h3>

                <form onSubmit={handleSearchPatient}>

                    {/* Patient ID or Name Input */}
                    <input
                        type="text"
                        placeholder="Enter Patient ID or Name"
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        required
                    />

                    {/* Search Button */}
                    <button type="submit" disabled={isSearching}>
                        {isSearching ? "Searching..." : "Search"}
                    </button>

                    {/* Clear Search Button */}
                    <button
                        type="button"
                        onClick={handleClearSearch}
                    >
                        Clear Search
                    </button>

                </form>

            </div>

            {/* Success or Error Message */}
            {message && (
                <p className="medical-message">
                    {message}
                </p>
            )}

            {/* 2.1.2 UPDATE FORM */}
            {recordId && (
                <NurseMedicalRecordsForm
                    patientId={patientId}
                    setPatientId={setPatientId}
                    recordId={recordId}
                    patients={patients}
                    isLoadingPatients={isLoadingPatients}
                    formData={formData}
                    handleChange={handleChange}
                    handleSubmit={handleSubmit}
                    clearForm={clearForm}
                />
            )}

            {/* 2.1.2 VIEW MEDICAL RECORDS */}
            <NurseMedicalRecordsList
                records={hasSearched ? searchResults : records}
                handleEdit={handleEdit}
            />

        </>
    );
}

export default NurseMedicalRecordsPage;
