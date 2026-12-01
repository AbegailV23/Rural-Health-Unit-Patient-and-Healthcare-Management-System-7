// Form para mag-add at mag-update ng patient medical record

// WBS 2.1.1 – Record Patient Medical Information
// The nurse selects an existing patient instead of typing an unknown ID.
function NurseMedicalRecordsForm({
    patientId,
    setPatientId,
    recordId,
    setRecordId,
    patients,
    isLoadingPatients,
    formData,
    handleChange,
    handleSubmit,
    clearForm,
    allowRecordIdInput
}) {
    const selectedPatient = patients.find((patient) => {
        return String(patient.patient_id) === String(patientId);
    });

    const isUpdate = Boolean(recordId);

    let patientName = "";

    if (selectedPatient) {
        patientName = selectedPatient.first_name || "";

        if (selectedPatient.middle_name) {
            patientName += " " + selectedPatient.middle_name;
        }

        if (selectedPatient.last_name) {
            patientName += " " + selectedPatient.last_name;
        }
    }

    return (
        <div className="medical-form-container">

            <h3>
                {isUpdate ? "Update Medical Record" : "Add Medical Record"}
            </h3>

            <form onSubmit={handleSubmit}>

                {/* WBS 2.1.1 – Patient selection */}
                <div className="medical-input-group">
                    <label>Patient</label>

                    {isUpdate && !allowRecordIdInput ? (
                        <input
                            type="number"
                            value={patientId}
                            disabled
                            min="1"
                            required
                        />
                    ) : (
                        <select
                            value={patientId}
                            onChange={(e) => setPatientId(e.target.value)}
                            disabled={isLoadingPatients}
                            required
                        >
                            <option value="">
                                {isLoadingPatients
                                    ? "Loading patients..."
                                    : "Select Patient"}
                            </option>

                            {patients.map((patient) => {
                                const optionName = [
                                    patient.first_name,
                                    patient.middle_name,
                                    patient.last_name
                                ].filter(Boolean).join(" ");

                                return (
                                    <option
                                        key={patient.patient_id}
                                        value={patient.patient_id}
                                    >
                                        {patient.patient_id} - {optionName}
                                    </option>
                                );
                            })}
                        </select>
                    )}
                </div>

                {/* WBS 2.1.1 – Selected patient information */}
                {selectedPatient && (
                    <div className="medical-selected-patient">
                        <h4>Selected Patient Information</h4>

                        <p>
                            <strong>Patient ID:</strong>{" "}
                            {selectedPatient.patient_id}
                        </p>

                        <p>
                            <strong>Name:</strong> {patientName}
                        </p>

                        <p>
                            <strong>Birth Date:</strong>{" "}
                            {String(selectedPatient.birth_date).slice(0, 10)}
                        </p>

                        <p>
                            <strong>Gender:</strong>{" "}
                            {selectedPatient.gender}
                        </p>

                        <p>
                            <strong>Address:</strong>{" "}
                            {selectedPatient.address}
                        </p>

                        <p>
                            <strong>Contact Number:</strong>{" "}
                            {selectedPatient.contact_number}
                        </p>
                    </div>
                )}

                {/* WBS 2.1.1 – Optional update record ID */}
                {allowRecordIdInput && (
                    <div className="medical-input-group">
                        <label>Record ID to Update (optional)</label>

                        <input
                            type="number"
                            value={recordId || ""}
                            onChange={(e) => setRecordId(e.target.value)}
                            placeholder="Leave blank to save a new record"
                            min="1"
                        />
                    </div>
                )}

                {/* Visit Date */}
                <div className="medical-input-group">
                    <label>Visit Date</label>

                    <input
                        type="date"
                        name="visit_date"
                        value={formData.visit_date}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Blood Pressure */}
                <div className="medical-input-group">
                    <label>Blood Pressure</label>

                    <input
                        type="text"
                        name="blood_pressure"
                        placeholder="Example: 120/80"
                        value={formData.blood_pressure}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Temperature */}
                <div className="medical-input-group">
                    <label>Temperature (°C)</label>

                    <input
                        type="number"
                        name="temperature"
                        step="0.01"
                        min="0"
                        value={formData.temperature}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Weight */}
                <div className="medical-input-group">
                    <label>Weight (kg)</label>

                    <input
                        type="number"
                        name="weight"
                        step="0.01"
                        min="0"
                        value={formData.weight}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Height */}
                <div className="medical-input-group">
                    <label>Height (cm)</label>

                    <input
                        type="number"
                        name="height"
                        step="0.01"
                        min="0"
                        value={formData.height}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Symptoms */}
                <div className="medical-input-group">
                    <label>Symptoms</label>

                    <textarea
                        name="symptoms"
                        value={formData.symptoms}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Diagnosis */}
                <div className="medical-input-group">
                    <label>Diagnosis</label>

                    <textarea
                        name="diagnosis"
                        value={formData.diagnosis}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Treatment */}
                <div className="medical-input-group">
                    <label>Treatment</label>

                    <textarea
                        name="treatment"
                        value={formData.treatment}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Additional Notes */}
                <div className="medical-input-group">
                    <label>Notes</label>

                    <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                    />
                </div>

                {/* Form Buttons */}
                <div className="medical-buttons">

                    {/* WBS 2.1.1 – Record Patient Medical Information */}
                    <button type="submit" className="medical-save-btn">
                        {isUpdate ? "Update Medical Record" : "Save Medical Record"}
                    </button>

                    <button
                        type="button"
                        className="medical-clear-btn"
                        onClick={clearForm}
                    >
                        Clear
                    </button>

                </div>

            </form>
        </div>
    );
}

export default NurseMedicalRecordsForm;
