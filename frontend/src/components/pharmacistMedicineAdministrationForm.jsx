import React, { useEffect, useState } from "react";

import "../style/pharmacistMedicineAdministration.css";

// WBS 4.2.1 – Record Patient Medicine Administration
const PATIENTS_URL = "http://localhost:3000/medicine-administration/patients";
const MEDICINES_URL = "http://localhost:3000/medicine";
const SAVE_URL = "http://localhost:3000/medicine-administration";

function getToday() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);

    return local.toISOString().slice(0, 10);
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

async function fetchJson(url) {
    const response = await fetch(url, {
        credentials: "include"
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Unable to load form data.");
    }

    return data;
}

export default function PharmacistMedicineAdministrationForm() {
    const [patients, setPatients] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [form, setForm] = useState({
        patient_id: "",
        medicine_id: "",
        quantity: "",
        administration_date: getToday(),
        notes: ""
    });
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadOptions() {
            try {
                setIsLoading(true);
                setMessage("");
                setMessageType("");

                const [patientRows, medicineRows] = await Promise.all([
                    fetchJson(PATIENTS_URL),
                    fetchJson(MEDICINES_URL)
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

            setMessage(data.message || "Medicine administration recorded successfully.");
            setMessageType("success");
            setForm({
                patient_id: "",
                medicine_id: "",
                quantity: "",
                administration_date: getToday(),
                notes: ""
            });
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
        </section>
    );
}