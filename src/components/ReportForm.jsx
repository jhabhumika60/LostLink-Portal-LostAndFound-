import { useState } from "react";

function ReportForm({ user, onAddItem, onCancel }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("Lost");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState("");

  function handlePhoneChange(e) {
    // Allow only digits and limit to 10 characters
    const digitsOnly = e.target.value
      .replace(/\D/g, "")
      .slice(0, 10);

    setPhone(digitsOnly);
  }

  function handlePhoto(e) {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Photo must be smaller than 2 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(reader.result);
    };

    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Validate contact number before submitting
    if (!/^[0-9]{10}$/.test(phone)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    const item = {
      id: Date.now(),
      name: name.trim(),
      category,
      status,
      location: location.trim(),
      phone,
      description: description.trim(),
      photo,
      date: new Date().toLocaleDateString(),
      reportedBy: user.username
    };

    onAddItem(item);
  }

  return (
    <div className="report-page">
      <form className="report-form" onSubmit={handleSubmit}>
        <h2>Report an Item</h2>
        <p>Help reunite lost belongings with their owners.</p>

        <label>Item Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Black Wallet"
          required
        />

        <label>Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          <option value="">Select category</option>
          <option value="Electronics">Electronics</option>
          <option value="Bags">Bags</option>
          <option value="Books">Books</option>
          <option value="ID Cards">ID Cards</option>
          <option value="Clothing">Clothing</option>
          <option value="Keys">Keys</option>
          <option value="Other">Other</option>
        </select>

        <label>Item Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="Lost">Lost</option>
          <option value="Found">Found</option>
        </select>

        <label>Location</label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Where was it lost or found?"
          required
        />

        <label>Contact Number</label>
        <input
          type="tel"
          inputMode="numeric"
          value={phone}
          onChange={handlePhoneChange}
          placeholder="Enter 10-digit mobile number"
          pattern="[0-9]{10}"
          minLength={10}
          maxLength={10}
          title="Enter exactly 10 digits."
          required
        />

        <label>Item Photo (optional)</label>
        <input
          type="file"
          accept="image/*"
          onChange={handlePhoto}
        />

        {photo && (
          <div className="photo-preview">
            <img src={photo} alt="Selected item" />

            <button
              type="button"
              onClick={() => setPhoto("")}
            >
              Remove Photo
            </button>
          </div>
        )}

        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the item..."
          rows="4"
          required
        />

        <div className="form-buttons">
          <button type="submit">Submit Report</button>

          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReportForm;