import React from "react";

import "../style/medicineStock.css";
import "../style/pharmacistMedicine.css";

// WBS 4.1.2 – Stock status comes from the backend when available.
// The fallback keeps the list correct if an older API response is used.
function getStockStatus(medicine) {
    if (medicine.stock_status) {
        return medicine.stock_status;
    }

    if (Number(medicine.quantity) === 0) {
        return "Out of Stock";
    }

    if (Number(medicine.quantity) <= 10) {
        return "Low Stock";
    }

    return "Available";
}

function getStockClass(status) {
    if (status === "Out of Stock") {
        return "out-of-stock";
    }

    if (status === "Low Stock") {
        return "low-stock";
    }

    return "available";
}

export default function MedicineList({
    medicines,
    handleEdit,
    handleDelete
}) {
    return (
        <div className="medicine-list">
            <h2>Medicine Records</h2>

            {medicines.length === 0 ? (
                <p>No medicine records available.</p>
            ) : (
                <div className="medicine-grid">
                    {medicines.map((medicine) => {
                        const status = getStockStatus(medicine);
                        const statusClass = getStockClass(status);

                        return (
                            <div className="medicine-card" key={medicine.id}>
                                <h3>{medicine.name}</h3>

                                <p>Category: {medicine.category}</p>
                                <p>Quantity: {medicine.quantity}</p>
                                <p>
                                    Expiration:{" "}
                                    {String(medicine.expiration).slice(0, 10)}
                                </p>
                                <p>Description: {medicine.description}</p>

                                <p>
                                    Status:{" "}
                                    <span
                                        className={
                                            "stock-status " + statusClass
                                        }
                                    >
                                        {status}
                                    </span>
                                </p>

                                <div className="medicine-actions">
                                    <button onClick={() => handleEdit(medicine)}>
                                        Edit
                                    </button>

                                    <button
                                        className="delete-button"
                                        onClick={() =>
                                            handleDelete(medicine.id)
                                        }
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}