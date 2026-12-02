import React, { useEffect, useState } from "react";

import "../style/pharmacistMedicineAdministration.css";

// WBS 4.2.1 – Record Patient Medicine Administration
// WBS 4.2.2 – Retrieve and display medicine administration records
const PATIENTS_URL = "http://localhost:3000/medicine-administration/patients";
const MEDICINES_URL = "http://localhost:3000/medicine";
const RECORDS_URL = "http://localhost:3000/medicine-administration";
const SAVE_URL = "http://localhost:3000/medicine-administration";

const EMPTY_FILTERS = {
    patient_name: "",
    medicine_name: "",
    administration_date: ""
};

function getToday() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);

    return local.toISOString().slice(0, 10);
}

function emptyForm() {
    return {
        patient_id: "",
        medicine_id: "",
        quantity: "",
        administration_date: getToday(),
        notes: ""
    };
}

function formatPatientName(patient) {
    const middleName = patient.middle_name ? " " + patient.middle_name : "";

    return (
        patient.patient_id +
        " - " +
        patient.first_name +
        middleName +
        " " +
        patient.last_name
    ).replace(/\s+/g, " ").trim();
}

function formatAdministrationDate(value) {
    return String(value || "")
        .replace("T", " ")
        .slice(0, 16);
}

function buildRecordsUrl(filters) {
    const params = new URLSearchParams();

    Object.keys(filters).forEach((key) => {
        const value = String(filters[key] || "").trim();

        if (value) {
            params.append(key, value);
        }
    });

    const query = params.toString();

    return query ? `${RECORDS_URL}?${query}` : RECORDS_URL;
}

async function fetchJson(url, fallbackMessage) {
    const response = await fetch(url, {
        credentials: "include"
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || fallbackMessage);
    }

    return data;
}

export default function PharmacistMedicineAdministrationForm({ onSaved }) {
    const [patients, setPatients] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [records, setRecords] = useState([]);
    const [filters, setFilters] = useState({ ...EMPTY_FILTERS });
    const [recordError, setRecordError] = useState("");
    const [isLoadingRecords, setIsLoadingRecords] = useState(true);

    async function fetchRecords(currentFilters = filters) {
        try {
            setIsLoadingRecords(true);
            setRecordError("");

            const data = await fetchJson(
                buildRecordsUrl(currentFilters),
                "Unable to load administration records."
            );

            setRecords(Array.isArray(data) ? data : []);
        } catch (error) {
            setRecords([]);
            setRecordError(error.message || "Unable to load administration records.");
        } finally {
            setIsLoadingRecords(false);
        }
    }

    async function refreshMedicines() {
        try {
            const data = await fetchJson(MEDICINES_URL, "Unable to refresh medicines.");

            setMedicines(Array.isArray(data) ? data : []);
        } catch {
            // Keep the current dropdown values if the refresh fails.
        }
    }

    useEffect(() => {
        let active = true;

        async function loadOptions() {
            try {
                setIsLoading(true);
                setMessage("");
                setMessageType("");

                const [patientRows, medicineRows] = await Promise.all([
                    fetchJson(PATIENTS_URL, "Unable to load patients."),
                    fetchJson(MEDICINES_URL, "Unable to load medicines.")
                ]);

                if (!active) {
                    return;
                }

                setPatients(Array.isArray(patientRows) ? patientRows : []);
                setMedicines(Array.isArray(medicineRows) ? medicineRows : []);
            } catch (error) {
                if (!active) {
                    return;
                }

                setPatients([]);
                setMedicines([]);
                setMessage(error.message || "Unable to load patients and medicines.");
                setMessageType("error");
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        }

        loadOptions();
        fetchRecords(EMPTY_FILTERS);

        return () => {
            active = false;
        };
    }, []);

    function handleChange(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
        setMessage("");
        setMessageType("");
    }

    function handleFilterChange(event) {
        setFilters({
            ...filters,
            [event.target.name]: event.target.value
        });
    }

    async function handleFilterSubmit(event) {
        event.preventDefault();

        await fetchRecords(filters);
    }

    async function handleClearFilters() {
        const cleared = { ...EMPTY_FILTERS };

        setFilters(cleared);
        await fetchRecords(cleared);
    }

    function validateForm() {
        if (!form.patient_id) {
            return "Please select a patient.";
        }

        if (!form.medicine_id) {
            return "Please select a medicine.";
        }

        if (
            !/^\d+$/.test(String(form.quantity).trim()) ||
            Number(form.quantity) <= 0
        ) {
            return "Quantity must be a positive whole number.";
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(form.administration_date)) {
            return "Please select a valid administration date.";
        }

        return "";
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setMessage(validationError);
            setMessageType("error");
            return;
        }

        setIsSaving(true);
        setMessage("");
        setMessageType("");

        try {
            const response = await fetch(SAVE_URL, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    patient_id: form.patient_id,
                    medicine_id: form.medicine_id,
                    quantity: form.quantity,
                    administration_date: form.administration_date,
                    notes: form.notes
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Failed to save administration record.");
            }

            // Refresh everything from the backend without reloading the page.
            await fetchRecords(EMPTY_FILTERS);
            await refreshMedicines();

            if (typeof onSaved === "function") {
                await onSaved();
            }

            setForm(emptyForm());
            setFilters({ ...EMPTY_FILTERS });
            setMessage(data.message || "Medicine administration recorded successfully.");
            setMessageType("success");
        } catch (error) {
            setMessage(error.message || "Something went wrong.");
            setMessageType("error");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <section className="medicine-administration">
            <div className="administration-card">
                {message && (
                    <div className={`administration-message ${messageType}`}>
                        {message}
                    </div>
                )}

                {isLoading ? (
                    <p className="administration-loading">
                        Loading patients and medicines...
                    </p>
                ) : (
                    <form className="administration-form" onSubmit={handleSubmit}>
                        <div className="administration-grid">
                            <div className="administration-field full">
                                <label htmlFor="administration-patient">Patient</label>
                                <select
                                    id="administration-patient"
                                    name="patient_id"
                                    value={form.patient_id}
                                    onChange={handleChange}
                                    disabled={isSaving}
                                    required
                                >
                                    <option value="">Select patient</option>
                                    {patients.map((patient) => (
                                        <option
                                            key={patient.patient_id}
                                            value={patient.patient_id}
                                        >
                                            {formatPatientName(patient)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="administration-field full">
                                <label htmlFor="administration-medicine">Medicine</label>
                                <select
                                    id="administration-medicine"
                                    name="medicine_id"
                                    value={form.medicine_id}
                                    onChange={handleChange}
                                    disabled={isSaving}
                                    required
                                >
                                    <option value="">Select medicine</option>
                                    {medicines.map((medicine) => (
                                        <option key={medicine.id} value={medicine.id}>
                                            {medicine.name} - {medicine.quantity} available
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="administration-field">
                                <label htmlFor="administration-quantity">Quantity</label>
                                <input
                                    id="administration-quantity"
                                    name="quantity"
                                    type="number"
                                    min="1"
                                    step="1"
                                    inputMode="numeric"
                                    placeholder="Enter quantity"
                                    value={form.quantity}
                                    onChange={handleChange}
                                    disabled={isSaving}
                                    required
                                />
                            </div>

                            <div className="administration-field">
                                <label htmlFor="administration-date">
                                    Administration date
                                </label>
                                <input
                                    id="administration-date"
                                    name="administration_date"
                                    type="date"
                                    value={form.administration_date}
                                    onChange={handleChange}
                                    disabled={isSaving}
                                    required
                                />
                            </div>

                            <div className="administration-field full">
                                <label htmlFor="administration-notes">
                                    Notes (optional)
                                </label>
                                <textarea
                                    id="administration-notes"
                                    name="notes"
                                    rows="3"
                                    placeholder="Add notes if needed"
                                    value={form.notes}
                                    onChange={handleChange}
                                    disabled={isSaving}
                                />
                            </div>
                        </div>

                        <div className="administration-actions">
                            <button
                                type="submit"
                                className="administration-submit"
                                disabled={isSaving}
                            >
                                {isSaving ? "Saving..." : "Save Administration"}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            <div className="administration-card administration-history-card">
                <h2 className="administration-subheading">Administration History</h2>

                <form className="administration-filters" onSubmit={handleFilterSubmit}>
                    <div className="administration-filter-field">
                        <label htmlFor="filter-patient-name">Patient Name</label>
                        <input
                            id="filter-patient-name"
                            name="patient_name"
                            type="text"
                            placeholder="Search patient name"
                            value={filters.patient_name}
                            onChange={handleFilterChange}
                        />
                    </div>

                    <div className="administration-filter-field">
                        <label htmlFor="filter-medicine-name">Medicine Name</label>
                        <input
                            id="filter-medicine-name"
                            name="medicine_name"
                            type="text"
                            placeholder="Search medicine name"
                            value={filters.medicine_name}
                            onChange={handleFilterChange}
                        />
                    </div>

                    <div className="administration-filter-field">
                        <label htmlFor="filter-date">Administration Date</label>
                        <input
                            id="filter-date"
                            name="administration_date"
                            type="date"
                            value={filters.administration_date}
                            onChange={handleFilterChange}
                        />
                    </div>

                    <div className="administration-filter-actions">
                        <button type="submit" className="administration-filter-button">
                            Search
                        </button>
                        <button
                            type="button"
                            className="administration-clear-button"
                            onClick={handleClearFilters}
                        >
                            Clear
                        </button>
                    </div>
                </form>

                {recordError && (
                    <div className="administration-record-error">{recordError}</div>
                )}

                {isLoadingRecords ? (
                    <p className="administration-loading">
                        Loading administration records...
                    </p>
                ) : (
                    <div className="administration-table-wrap">
                        <table className="administration-table">
                            <thead>
                                <tr>
                                    <th>Patient Name</th>
                                    <th>Medicine Name</th>
                                    <th>Quantity</th>
                                    <th>Administration Date</th>
                                    <th>Administered By</th>
                                </tr>
                            </thead>
                            <tbody>
                                {records.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="administration-empty">
                                            No administration records found.
                                        </td>
                                    </tr>
                                ) : (
                                    records.map((record) => (
                                        <tr key={record.id}>
                                            <td>{record.patient_name}</td>
                                            <td>{record.medicine_name}</td>
                                            <td>{record.quantity}</td>
                                            <td>
                                                {formatAdministrationDate(
                                                    record.administration_date
                                                )}
                                            </td>
                                            <td>{record.administered_by || "-"}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}