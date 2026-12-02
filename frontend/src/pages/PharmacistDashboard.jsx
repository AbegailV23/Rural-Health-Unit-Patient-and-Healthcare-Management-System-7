import React, { useState, useEffect } from "react";

import MedicineHeader from "../components/pharmacistMedicineHeader.jsx";
import MedicineForm from "../components/pharmacistMedicineForm.jsx";
import MedicineList from "../components/pharmacistMedicineList.jsx";
import PharmacistMedicineAdministrationForm from "../components/pharmacistMedicineAdministrationForm.jsx";

import "../style/pharmacistMedicine.css";

const API_URL = "http://localhost:3000/medicine";

export default function PharmacistDashboard({ activeKey } = {}) {
    const showInventory = !activeKey || activeKey === "medicine-inventory";
    const showAdministration =
        !activeKey || activeKey === "medicine-administration";

    const [medicines, setMedicines] = useState([]);

    const [form, setForm] = useState({
        name: "",
        category: "",
        quantity: "",
        expiration: "",
        description: ""
    });

    const [editing, setEditing] = useState(null);

    async function getData() {
        try {
            const response = await fetch(API_URL, {
                credentials: "include"
            });
            const data = await response.json();

            setMedicines(data);
        } catch (error) {
            console.log(error);
            alert("Cannot connect to the server.");
        }
    }

    useEffect(() => {
        getData();
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();

        const method = editing ? "PUT" : "POST";
        const url = editing ? `${API_URL}/${editing}` : API_URL;

        try {
            const response = await fetch(url, {
                method: method,
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(form)
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);

            setForm({
                name: "",
                category: "",
                quantity: "",
                expiration: "",
                description: ""
            });

            setEditing(null);
            getData();

        } catch (error) {
            console.log(error);
            alert("Something went wrong.");
        }
    }

    function handleEdit(medicine) {
        setForm({
            name: medicine.name,
            category: medicine.category,
            quantity: medicine.quantity,
            expiration: String(medicine.expiration).slice(0, 10),
            description: medicine.description || ""
        });

        setEditing(medicine.id);
    }

    async function handleDelete(id) {
        if (window.confirm("Are you sure you want to delete this medicine?")) {
            try {
                const response = await fetch(`${API_URL}/${id}`, {
                    method: "DELETE",
                    credentials: "include"
                });

                const data = await response.json();

                if (!response.ok) {
                    alert(data.message);
                    return;
                }

                alert(data.message);
                getData();

            } catch (error) {
                console.log(error);
                alert("Unable to delete medicine.");
            }
        }
    }

    // WBS 4.1.2 – Summary cards use stock statuses returned by the backend.
    const stockCounts = {
        available: medicines.filter(
            (medicine) => medicine.stock_status === "Available"
        ).length,
        lowStock: medicines.filter(
            (medicine) => medicine.stock_status === "Low Stock"
        ).length,
        outOfStock: medicines.filter(
            (medicine) => medicine.stock_status === "Out of Stock"
        ).length
    };

    return (
        <div className="pharmacist-dashboard">

            {showInventory && (
            <section className="medicine-inventory-section">
                <MedicineHeader />

                <div className="stock-summary">
                    <div className="summary-card available">
                        <div className="summary-details">
                            <span className="summary-label">Available</span>
                            <strong className="summary-value">
                                {stockCounts.available}
                            </strong>
                        </div>
                    </div>

                    <div className="summary-card low-stock">
                        <div className="summary-details">
                            <span className="summary-label">Low Stock</span>
                            <strong className="summary-value">
                                {stockCounts.lowStock}
                            </strong>
                        </div>
                    </div>

                    <div className="summary-card out-of-stock">
                        <div className="summary-details">
                            <span className="summary-label">Out of Stock</span>
                            <strong className="summary-value">
                                {stockCounts.outOfStock}
                            </strong>
                        </div>
                    </div>
                </div>

                <div className="pharmacist-content">

                    <MedicineForm
                        form={form}
                        setForm={setForm}
                        handleSubmit={handleSubmit}
                        editing={editing}
                    />

                    <MedicineList
                        medicines={medicines}
                        handleEdit={handleEdit}
                        handleDelete={handleDelete}
                    />

                </div>
            </section>
            )}

            {showAdministration && (
            <section className="medicine-administration-section">
                <div className="medicine-header">
                    <div>
                        <h1>Medicine Administration Records</h1>
                        <p>Record medicines given or administered to patients.</p>
                    </div>
                </div>

                <PharmacistMedicineAdministrationForm onSaved={getData} />
            </section>
            )}
        </div>
    );
}