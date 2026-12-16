
import { useState } from "react";
import ReportForm from "../components/ReportForm";
import ClaimForm from "../components/ClaimForm";
import { getItems, saveItems } from "../utils/storage";
import { findMatches } from "../utils/matchItems";

function Home({ user, onLogout }) {
  const [page, setPage] = useState("Dashboard");
  const [showForm, setShowForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedDetails, setSelectedDetails] = useState(null);
  const [items, setItems] = useState(() => getItems());
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [claims, setClaims] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("lostlinkClaims")) || [];
    } catch {
      return [];
    }
  });

  function addItem(item) {
    const updatedItems = [...getItems(), item];
    saveItems(updatedItems);
    setItems(updatedItems);
    setShowForm(false);
    setSelectedItem(null);
    setSelectedDetails(null);
    setPage("Dashboard");
    setSearch("");
    setCategory("All");
  }

  function goToPage(newPage) {
    setPage(newPage);
    setShowForm(false);
    setSelectedItem(null);
    setSelectedDetails(null);
    setSearch("");
    setCategory("All");
  }

  function markRecovered(id) {
    const updatedItems = items.map((item) =>
      item.id === id ? { ...item, status: "Recovered" } : item
    );

    saveItems(updatedItems);
    setItems(updatedItems);

    if (selectedDetails && selectedDetails.id === id) {
      setSelectedDetails({ ...selectedDetails, status: "Recovered" });
    }
  }

  function deleteItem(id) {
    if (!window.confirm("Are you sure you want to delete this item?")) {
      return;
    }

    const updatedItems = items.filter((item) => item.id !== id);
    saveItems(updatedItems);
    setItems(updatedItems);
    setSelectedDetails(null);
  }

  function submitClaim(claim) {
    const alreadyClaimed = claims.some(
      (c) =>
        c.itemId === claim.itemId &&
        c.claimant === user.username &&
        c.status !== "Rejected"
    );

    if (alreadyClaimed) {
      alert("You have already submitted a claim for this item.");
      return;
    }

    const updatedClaims = [...claims, claim];

    localStorage.setItem("lostlinkClaims", JSON.stringify(updatedClaims));
    setClaims(updatedClaims);
    setSelectedItem(null);
    setShowForm(false);
    setSelectedDetails(null);
    setPage("My Claims");

    alert("Your claim request has been submitted!");
  }

  const totalItems = items.length;
  const lostItems = items.filter((item) => item.status === "Lost").length;
  const foundItems = items.filter((item) => item.status === "Found").length;
  const recoveredItems = items.filter((item) => item.status === "Recovered").length;

  const myReports = items.filter(
    (item) => item.reportedBy === user.username
  );

  const myClaims = claims.filter(
    (claim) => claim.claimant === user.username
  );

  const filteredItems = items.filter((item) => {
    const text = search.trim().toLowerCase();

    const matchesSearch =
      (item.name || "").toLowerCase().includes(text) ||
      (item.location || "").toLowerCase().includes(text);

    const matchesCategory =
      category === "All" || item.category === category;

    const matchesPage =
      page === "Lost Items"
        ? item.status === "Lost"
        : page === "Found Items"
        ? item.status === "Found"
        : page === "My Reports"
        ? item.reportedBy === user.username
        : true;

    return matchesSearch && matchesCategory && matchesPage;
  });

  // SMART MATCH FINDER
  function renderSmartMatches() {
    const matches = myReports
      .filter((item) => item.status === "Lost")
      .flatMap((lostItem) =>
        findMatches(lostItem, items).map((match) => ({
          ...match,
          lostItem
        }))
      );

    return (
      <section className="items-section">
        <div className="items-header">
          <div>
            <p className="section-tag">SMART MATCH FINDER</p>
            <h2>Possible Matches</h2>
            <p className="section-subtitle">
              Found items that may match your lost reports.
            </p>
          </div>
          <span className="items-count">{matches.length} Matches</span>
        </div>

        {matches.length === 0 ? (
          <div className="empty-items">
            <span>🔎</span>
            <h3>No possible matches yet</h3>
            <p>
              When a similar found item is reported, it will appear here.
            </p>
          </div>
        ) : (
          <div className="home-cards item-grid">
            {matches.map(({ item, score, lostItem }) => (
              <div
                className="info-card item-card"
                key={`${lostItem.id}-${item.id}`}
              >
                <span className="status-badge found-badge">
                  {score}% Match
                </span>

                {item.photo && (
                  <img
                    src={item.photo}
                    alt={item.name}
                    className="item-photo"
                  />
                )}

                <h3>{item.name}</h3>
                <p>📂 Category: {item.category}</p>
                <p>📍 Location: {item.location}</p>
                <p>🔎 Matching your report: {lostItem.name}</p>

                <button
                  type="button"
                  className="details-btn"
                  onClick={() => {
                    setSelectedDetails(item);
                    setSelectedItem(null);
                    setShowForm(false);
                  }}
                >
                  👁 View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  function renderItemCard(item) {
    return (
      <div className="info-card item-card" key={item.id}>
        {item.photo && (
          <img src={item.photo} alt={item.name} className="item-photo" />
        )}

        <span
          className={
            item.status === "Lost"
              ? "status-badge lost-badge"
              : item.status === "Found"
              ? "status-badge found-badge"
              : "status-badge recovered-badge"
          }
        >
          {item.status}
        </span>

        <h3>{item.name}</h3>
        <p>📂 Category: {item.category}</p>
        <p>📍 Location: {item.location}</p>
        <p>📞 Contact: {item.phone}</p>
        <p>{item.description}</p>
        <p className="item-date">📅 Reported on: {item.date}</p>

        <div className="item-actions">
          <button
            type="button"
            className="details-btn"
            onClick={() => {
              setSelectedItem(null);
              setShowForm(false);
              setSelectedDetails(item);
            }}
          >
            👁 View Details
          </button>

          {item.status === "Found" &&
            item.reportedBy !== user.username && (
              <button
                type="button"
                className="recovered-btn"
                onClick={() => {
                  setSelectedDetails(null);
                  setShowForm(false);
                  setSelectedItem(item);
                }}
              >
                📩 Claim Item
              </button>
            )}

          {item.status !== "Recovered" &&
            item.reportedBy === user.username && (
              <button
                type="button"
                className="recovered-btn"
                onClick={() => markRecovered(item.id)}
              >
                ✓ Mark Recovered
              </button>
            )}

          {item.reportedBy === user.username && (
            <button
              type="button"
              className="delete-btn"
              onClick={() => deleteItem(item.id)}
            >
              🗑 Delete
            </button>
          )}
        </div>
      </div>
    );
  }

  function renderDetails() {
    const item = selectedDetails;
    if (!item) return null;

    return (
      <section className="details-card">
        <p className="section-tag">LOSTLINK ITEM INFORMATION</p>
        <h2>{item.name}</h2>

        {item.photo && (
          <img src={item.photo} alt={item.name} className="details-image" />
        )}

        <span
          className={
            item.status === "Lost"
              ? "status-badge lost-badge"
              : item.status === "Found"
              ? "status-badge found-badge"
              : "status-badge recovered-badge"
          }
        >
          {item.status}
        </span>

        <div className="details-information">
          <p><strong>Item Name:</strong> {item.name || "Not provided"}</p>
          <p><strong>Category:</strong> {item.category || "Not provided"}</p>
          <p><strong>Location:</strong> {item.location || "Not provided"}</p>
          <p><strong>Contact Number:</strong> {item.phone || "Not provided"}</p>
          <p><strong>Description:</strong> {item.description || "No description available"}</p>
          <p><strong>Reported By:</strong> {item.reportedBy || "Unknown"}</p>
          <p><strong>Reported On:</strong> {item.date || "Not provided"}</p>
        </div>

        <div className="item-actions details-actions">
          {item.status === "Found" &&
            item.reportedBy !== user.username && (
              <button
                type="button"
                className="recovered-btn"
                onClick={() => {
                  setSelectedDetails(null);
                  setSelectedItem(item);
                }}
              >
                📩 Claim Item
              </button>
            )}

          <button
            type="button"
            className="details-btn"
            onClick={() => setSelectedDetails(null)}
          >
            ← Back to Items
          </button>
        </div>
      </section>
    );
  }

  function renderItemsSection() {
    return (
      <section className="items-section">
        <div className="items-header">
          <div>
            <p className="section-tag">LOST & FOUND COMMUNITY</p>
            <h2>
              {page === "Dashboard"
                ? "Recently Reported Items"
                : page === "Community"
                ? "Community Reports"
                : page}
            </h2>
            <p className="section-subtitle">
              Find your belongings or help someone find theirs.
            </p>
          </div>
          <span className="items-count">{filteredItems.length} Items</span>
        </div>

        <div className="search-filters">
          <input
            type="text"
            placeholder="🔎 Search by item name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Bags">Bags</option>
            <option value="Books">Books</option>
            <option value="ID Cards">ID Cards</option>
            <option value="Clothing">Clothing</option>
            <option value="Keys">Keys</option>
            <option value="Other">Other</option>
          </select>

          <button
            type="button"
            className="reset-filter-btn"
            onClick={() => {
              setSearch("");
              setCategory("All");
              if (page === "Lost Items" || page === "Found Items") {
                setPage("Dashboard");
              }
            }}
          >
            Reset Filters
          </button>
        </div>

        {filteredItems.length === 0 ? (
          <div className="empty-items">
            <span>🔍</span>
            <h3>No items found</h3>
            <p>Try another search or report a new item.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedDetails(null);
                setSelectedItem(null);
                setShowForm(true);
              }}
            >
              + Report an Item
            </button>
          </div>
        ) : (
          <div className="home-cards item-grid">
            {filteredItems.map(renderItemCard)}
          </div>
        )}
      </section>
    );
  }

  function renderMyClaims() {
    return (
      <section className="items-section">
        <div className="items-header">
          <div>
            <p className="section-tag">YOUR REQUESTS</p>
            <h2>My Claims</h2>
            <p className="section-subtitle">
              Check the status of your claim requests.
            </p>
          </div>
          <span className="items-count">{myClaims.length} Claims</span>
        </div>

        {myClaims.length === 0 ? (
          <div className="empty-items">
            <span>📩</span>
            <h3>No claims yet</h3>
            <p>Visit Found Items to submit a claim request.</p>
            <button type="button" onClick={() => goToPage("Found Items")}>
              Browse Found Items
            </button>
          </div>
        ) : (
          <div className="home-cards item-grid">
            {myClaims.map((claim) => (
              <div className="info-card item-card" key={claim.id}>
                <span className="status-badge found-badge">
                  {claim.status}
                </span>
                <h3>{claim.itemName}</h3>
                <p>👤 Claimant: {claim.claimant}</p>
                <p>📞 Contact: {claim.contact}</p>
                <p>📝 Reason: {claim.message}</p>
                <p>📅 Submitted: {claim.date}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h2 className="sidebar-logo">🔎 LostLink</h2>
        <p className="sidebar-label">MAIN MENU</p>

        {["Dashboard", "Lost Items", "Found Items"].map((name) => (
          <button
            type="button"
            key={name}
            className={page === name ? "side-link active" : "side-link"}
            onClick={() => goToPage(name)}
          >
            {name === "Dashboard" ? "▦" : name === "Lost Items" ? "🔍" : "📦"}{" "}
            {name}
          </button>
        ))}

        <button
          type="button"
          className="side-link"
          onClick={() => {
            setSelectedDetails(null);
            setSelectedItem(null);
            setShowForm(true);
          }}
        >
          🤝 Help Others
        </button>

        <button
          type="button"
          className={page === "Community" ? "side-link active" : "side-link"}
          onClick={() => goToPage("Community")}
        >
          👥 Community
        </button>

        <p className="sidebar-label account-label">YOUR ACCOUNT</p>

        <button
          type="button"
          className={page === "My Claims" ? "side-link active" : "side-link"}
          onClick={() => goToPage("My Claims")}
        >
          📩 My Claims
        </button>

        <button
          type="button"
          className={page === "My Account" ? "side-link active" : "side-link"}
          onClick={() => goToPage("My Account")}
        >
          👤 My Account
        </button>

        <button type="button" className="side-link logout-link" onClick={onLogout}>
          ↪ Logout
        </button>

        <div className="sidebar-help">
          <span className="help-icon">✦</span>
          <h4>Need help?</h4>
          <p>Help your campus community reunite with lost items.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedDetails(null);
              setSelectedItem(null);
              setShowForm(true);
            }}
          >
            REPORT AN ITEM
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="topbar-small">LOST & FOUND PORTAL</p>
            <h1>
              {selectedDetails
                ? "View Details"
                : selectedItem
                ? "Claim Item"
                : showForm
                ? "Report an Item"
                : page}
            </h1>
          </div>

          <div className="topbar-actions">
            {!showForm &&
              !selectedItem &&
              !selectedDetails &&
              page !== "My Account" &&
              page !== "My Claims" && (
                <input
                  className="topbar-search"
                  type="text"
                  placeholder="🔎 Search items..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              )}

            <button
              type="button"
              className="topbar-icon"
              title="My Account"
              onClick={() => goToPage("My Account")}
            >
              👤
            </button>
          </div>
        </header>

        {selectedDetails ? (
          renderDetails()
        ) : selectedItem ? (
          <ClaimForm
            item={selectedItem}
            user={user}
            onSubmit={submitClaim}
            onCancel={() => setSelectedItem(null)}
          />
        ) : showForm ? (
          <ReportForm
            user={user}
            onAddItem={addItem}
            onCancel={() => setShowForm(false)}
          />
        ) : page === "My Account" ? (
          <section className="account-page">
            <div className="account-card">
              <div className="profile-icon">👤</div>
              <p className="section-tag">YOUR PROFILE</p>
              <h2>My Account</h2>

              <div className="profile-details">
                <div>
                  <span>Username</span>
                  <strong>{user.username}</strong>
                </div>
                <div>
                  <span>Email Address</span>
                  <strong>{user.email}</strong>
                </div>
                <div>
                  <span>Total Reports</span>
                  <strong>{myReports.length}</strong>
                </div>
                <div>
                  <span>Recovered Items</span>
                  <strong>
                    {myReports.filter((item) => item.status === "Recovered").length}
                  </strong>
                </div>
              </div>

              <button type="button" onClick={() => goToPage("My Reports")}>
                View My Reports
              </button>
            </div>
          </section>
        ) : page === "My Claims" ? (
          renderMyClaims()
        ) : (
          <>
            {page === "Dashboard" && (
              <>
                <section className="welcome dashboard-welcome">
                  <div className="welcome-decoration">✦</div>
                  <p className="banner-label">YOUR COMMUNITY LOST & FOUND</p>
                  <h1>Find What You Lost!</h1>
                  <h3>Welcome, {user.username}!</h3>
                  <p>Help people find their lost belongings.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDetails(null);
                      setShowForm(true);
                    }}
                  >
                    + Report an Item
                  </button>
                </section>

                <section className="stats-section">
                  <div className="stats-card total-stat">
                    <span>📦</span>
                    <div><h3>{totalItems}</h3><p>Total Items</p></div>
                    <strong className="stat-number">{totalItems}</strong>
                  </div>
                  <div className="stats-card lost-stat">
                    <span>🔍</span>
                    <div><h3>{lostItems}</h3><p>Lost Items</p></div>
                    <strong className="stat-number">{lostItems}</strong>
                  </div>
                  <div className="stats-card found-stat">
                    <span>📋</span>
                    <div><h3>{foundItems}</h3><p>Found Items</p></div>
                    <strong className="stat-number">{foundItems}</strong>
                  </div>
                  <div className="stats-card recovered-stat">
                    <span>✅</span>
                    <div><h3>{recoveredItems}</h3><p>Recovered Items</p></div>
                    <strong className="stat-number">{recoveredItems}</strong>
                  </div>
                </section>

                <section className="home-cards shortcut-grid">
                  <button
                    type="button"
                    className="info-card clickable-card shortcut-lost"
                    onClick={() => goToPage("Lost Items")}
                  >
                    <span className="shortcut-icon">🔍</span>
                    <h3>Lost Items</h3>
                    <p>Search for lost belongings.</p>
                    <span className="shortcut-action">View lost items →</span>
                  </button>

                  <button
                    type="button"
                    className="info-card clickable-card shortcut-found"
                    onClick={() => goToPage("Found Items")}
                  >
                    <span className="shortcut-icon">📦</span>
                    <h3>Found Items</h3>
                    <p>Help return items to their owners.</p>
                    <span className="shortcut-action">View found items →</span>
                  </button>

                  <button
                    type="button"
                    className="info-card clickable-card shortcut-help"
                    onClick={() => {
                      setSelectedDetails(null);
                      setShowForm(true);
                    }}
                  >
                    <span className="shortcut-icon">🤝</span>
                    <h3>Help Others</h3>
                    <p>Report an item and help someone.</p>
                    <span className="shortcut-action">Report an item →</span>
                  </button>
                </section>
              </>
            )}

            {page === "Dashboard" && renderSmartMatches()}
            {renderItemsSection()}
          </>
        )}

        <footer className="dashboard-footer">
          <span>🔎 LostLink</span>
          <span>Helping lost items find their way home.</span>
        </footer>
      </main>
    </div>
  );
}

export default Home;
