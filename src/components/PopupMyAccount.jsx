import "../Styles/MyAccount.css";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const PopupMyAccount = ({ isOpen, onClose, onLogout, profile }) => {
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);

  useEffect(() => {
    if (isOpen && profile?.email) {
      fetchComplaints(profile.email);
    }
  }, [isOpen, profile]);

  const fetchComplaints = async (email) => {
    setLoadingComplaints(true);
    try {
      const response = await fetch(
        `http://localhost/reactphp/get_messages.php?email=${encodeURIComponent(email)}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        if (data.status === "success" && data.messages) {
          setComplaints(data.messages);
        }
      }
    } catch (err) {
      console.error("Error fetching complaints:", err);
    } finally {
      setLoadingComplaints(false);
    }
  };

  if (!profile) return null; // Render nothing if no profile data

  return (
    <div className={`account ${isOpen ? "show" : ""}`}>
      <div className="popup-content">
        <span className="close" onClick={onClose}>
          &times;
        </span>
        <div className="form-container">
          <h2>My Account</h2>
          <div className="profile-info">
            <p>
              <strong>Name:</strong> {profile.name}
            </p>
            <p>
              <strong>Contact:</strong> {profile.contact}
            </p>
            <p>
              <strong>Email:</strong> {profile.email}
            </p>
            <p>
              <strong>Address:</strong> {profile.address}
            </p>
          </div>

          {complaints.length > 0 && (
            <div className="complaints-section" style={{ marginTop: "20px", paddingTop: "20px", borderTop: "1px solid #ddd" }}>
              <h3 style={{ color: "#ff6b81", marginBottom: "10px" }}>Your Complaints</h3>
              {complaints.map((complaint) => (
                <div
                  key={complaint.id}
                  style={{
                    backgroundColor: "#f0f0f0",
                    padding: "10px",
                    marginBottom: "10px",
                    borderRadius: "5px",
                    borderLeft: "4px solid #17cd63",
                  }}
                >
                  <p style={{ margin: "5px 0", fontSize: "14px" }}>
                    <strong>Complaint:</strong> {complaint.message}
                  </p>
                  <p style={{ margin: "5px 0", fontSize: "14px", color: "#17cd63", fontWeight: "bold" }}>
                    ✓ Your issue will be resolved by:{" "}
                    {new Date(complaint.resolution_date).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}

          <button onClick={onLogout}>Logout</button>
        </div>
      </div>
    </div>
  );
};

export default PopupMyAccount;
