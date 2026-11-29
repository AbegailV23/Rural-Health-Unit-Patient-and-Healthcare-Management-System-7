
import { useState } from "react";
import "../DoctorPrescription.css";

function DoctorPrescriptionPage() {

    const [patientId, setPatientId] = useState("");
    const [receipt, setReceipt] = useState(null);
    const [message, setMessage] = useState("");

    // GET MEDICINE RECEIPT FROM BACKEND
    const getReceipt = async () => {

        if (patientId === "") {
            setMessage("Please enter Patient ID.");
            setReceipt(null);
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:3000/prescriptions/${patientId}/receipt`
            );

            const result = await response.json();

            if (response.ok) {

                setReceipt(result);
                setMessage("");

            } else {

                setReceipt(null);
                setMessage(result.message);

            }

        } catch (error) {

            console.log(error);
            setReceipt(null);
            setMessage("Unable to connect to the server.");

        }
    };

    // PRINT MEDICINE RECEIPT
    const printReceipt = () => {
        window.print();
    };

    return (

        <div className="doctor-prescription-page">

            <div className="prescription-header">

                <h1>Digital Medicine Receipt</h1>

                <p>
                    View and print patient medicine receipt.
                </p>

            </div>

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

            {receipt && (

                <div className="receipt-details">

                    <h2>Municipal Health Center</h2>

                    <h3>Digital Medicine Receipt</h3>

                    <h3>Patient Information</h3>

                    <p>
                        Patient ID: {receipt.patient.patient_id}
                    </p>

                    <p>
                        Patient Name: {receipt.patient.first_name}{" "}
                        {receipt.patient.middle_name}{" "}
                        {receipt.patient.last_name}
                    </p>

                    <p>
                        Birth Date: {receipt.patient.birth_date}
                    </p>

                    <p>
                        Gender: {receipt.patient.gender}
                    </p>

                    <p>
                        Address: {receipt.patient.address}
                    </p>

                    <p>
                        Contact Number: {receipt.patient.contact_number}
                    </p>

                    <h3>Prescribed Medicines</h3>

                    {receipt.prescriptions.map((item) => (

                        <div key={item.prescription_id}>

                            <p>
                                Medicine Name: {item.medicine_name}
                            </p>

                            <p>
                                Quantity: {item.quantity}
                            </p>

                            <p>
                                Prescription Date: {item.prescription_date}
                            </p>

                        </div>

                    ))}

                    <button
                        className="print-button"
                        onClick={printReceipt}
                    >
                        Print Receipt
                    </button>

                </div>

            )}

        </div>

    );
}

export default DoctorPrescriptionPage;
