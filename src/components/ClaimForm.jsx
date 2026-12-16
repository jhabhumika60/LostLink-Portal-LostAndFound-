
import { useState } from "react";

function ClaimForm({ item, user, onSubmit, onCancel }) {
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const claim = {
      id: Date.now(),
      itemId: item.id,
      itemName: item.name,
      claimant: user.username,
      email: user.email,
      contact: contact,
      message: message,
      status: "Pending",
      date: new Date().toLocaleDateString()
    };

    onSubmit(claim);
  }

  return (
    <section className="claim-form-card">
      <p className="section-tag">LOSTLINK CLAIM REQUEST</p>
      <h2>Claim Item</h2>

      <p>
        You are requesting to claim: <strong>{item.name}</strong>
      </p>

      <form onSubmit={handleSubmit}>
        <label>Your username</label>
        <input value={user.username} readOnly />
        
<label>Contact number</label>
<input
  type="tel"
  placeholder="Enter your 10-digit contact number"
  value={contact}
  onChange={(e) => {
    const value = e.target.value;

    if (/^[0-9]{0,10}$/.test(value)) {
      setContact(value);
    }
  }}
  maxLength={10}
  required
  pattern="[0-9]{10}"
  title="Enter exactly 10 digits"
/>


        <label>Why is this item yours?</label>
        <textarea
          placeholder="Describe the item or explain how you can identify it..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={10}
          rows={4}
        />

        <div className="item-actions">
          <button type="submit" className="recovered-btn">
            Submit Claim
          </button>

          <button
            type="button"
            className="delete-btn"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default ClaimForm;
