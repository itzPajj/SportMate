import { useState } from "react";
import Avatar from "../components/Avatar";

function Profile({
  profileData,
  setProfileData,
  selectedLocation,
  setSelectedLocation,
  indonesiaLocations,
  sports,
  profilePhoto,
  handlePhotoChange,
  connected,
  chatMessages,
  setProfilePhoto,
  photoError,
  setNotice,
  notice,
  isPro,
  onUpgradePro,
  connectionLimit,
}) {
  const [activeTab, setActiveTab] = useState("edit");

  const [formData, setFormData] = useState(() => ({
    ...profileData,
    location: selectedLocation,
    sports: profileData.sports || [],
  }));

  function updateField(field, value) {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function toggleProfileSport(sport) {
    setFormData((prev) => ({
      ...prev,
      sports: prev.sports.includes(sport)
        ? prev.sports.filter((item) => item !== sport)
        : [...prev.sports, sport],
    }));
  }

  function saveProfile() {
    if (!formData.name.trim()) {
      setNotice("Nama tidak boleh kosong.");
      return;
    }

    setProfileData({
      ...formData,
      name: formData.name.trim(),
    });

    setSelectedLocation(formData.location);
    setNotice("Profil berhasil disimpan!");
  }

  return (
    <section className="profile-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Atur bagaimana player lain melihat kamu</p>
          <h1>Profil & Pengaturan</h1>
        </div>
        <span className="saved-pill">☁ Tersimpan di perangkat</span>
      </div>

      <div className="profile-layout">
        <aside className="profile-summary">
          <div className="profile-cover">
            <span>🏸　⚽　🏓</span>
          </div>

          <div className="profile-summary-body">
            <div className="profile-photo-wrap">
              <Avatar
                player={{ avatar: "👤", color: "lime" }}
                photo={profilePhoto}
                size="xl"
              />

              <label className="photo-edit-button">
                📷
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                />
              </label>
            </div>

            <h2>{formData.name || "Guest User"}</h2>
            <p>
              {formData.age || "22"} tahun · {formData.location}
            </p>

            <p className="profile-bio">{formData.bio || "Belum ada bio."}</p>

            <div className="profile-stats">
              <span>
                <b>{connected.length}</b>
                <small>Player</small>
              </span>
              <span>
                <b>{Object.keys(chatMessages).length}</b>
                <small>Chat</small>
              </span>
              <span>
                <b>{formData.sports.length}</b>
                <small>Olahraga</small>
              </span>
            </div>
          </div>
        </aside>

        <div className="profile-form-panel">
          <div className="profile-tabs">
            <button
              className={activeTab === "edit" ? "active" : ""}
              onClick={() => {
                setActiveTab("edit");
                setNotice("");
              }}
            >
              ✎ Edit Profil
            </button>

            <button
              className={activeTab === "sports" ? "active" : ""}
              onClick={() => {
                setActiveTab("sports");
                setNotice("");
              }}
            >
              ♧ Olahraga
            </button>

            <button
              className={activeTab === "settings" ? "active" : ""}
              onClick={() => {
                setActiveTab("settings");
                setNotice("");
              }}
            >
              ⚙ Pengaturan
            </button>
          </div>

          {activeTab === "edit" && (
            <>
              <h2>Foto profil</h2>
              <p className="form-help">
                Gunakan foto yang jelas agar partner mudah mengenalimu.
              </p>

              <div className="photo-actions">
                <label className="secondary-button">
                  Pilih foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                  />
                </label>

                {profilePhoto && (
                  <button
                    className="secondary-button danger"
                    onClick={() => setProfilePhoto("")}
                  >
                    Hapus foto
                  </button>
                )}
              </div>

              {photoError && (
                <p className="error-text" role="alert">
                  {photoError}
                </p>
              )}

              <div className="form-divider" />

              <h2>Informasi pribadi</h2>
              <p className="form-help">
                Informasi ini akan membantu partner mengenalmu.
              </p>

              <div className="form-grid">
                <label>
                  Nama
                  <input
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                </label>

                <label>
                  Usia
                  <input
                    type="number"
                    min="1"
                    value={formData.age}
                    onChange={(e) => updateField("age", e.target.value)}
                  />
                </label>

                <label className="full-field">
                  Lokasi
                  <select
                    value={formData.location}
                    onChange={(e) => {
                      updateField("location", e.target.value);
                      setSelectedLocation(e.target.value);
                    }}
                  >
                    {indonesiaLocations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="full-field">
                  Bio singkat
                  <textarea
                    value={formData.bio}
                    onChange={(e) => updateField("bio", e.target.value)}
                    maxLength={150}
                  />
                  <small>{formData.bio.length}/150 karakter</small>
                </label>
              </div>

              <div className="form-footer">
                <button className="primary-button" onClick={saveProfile}>
                  ✓ Simpan perubahan
                </button>
              </div>
            </>
          )}

          {activeTab === "sports" && (
            <>
              <h2>Olahraga favorit</h2>
              <p className="form-help">
                Pilih olahraga yang kamu sukai atau sering kamu mainkan. Partner
                bisa melihat pilihan olahraga ini di profilmu.
              </p>

              <div className="sport-chips">
                {sports.map((sport) => {
                  const selected = formData.sports.includes(sport);

                  return (
                    <button
                      key={sport}
                      type="button"
                      className={`sport-chip ${selected ? "selected" : ""}`}
                      aria-pressed={selected}
                      onClick={() => toggleProfileSport(sport)}
                    >
                      {selected ? "✓ " : "+ "}
                      {sport}
                    </button>
                  );
                })}
              </div>

              <p className="form-help">
                {formData.sports.length} olahraga dipilih.
              </p>

              <div className="form-footer">
                <button className="primary-button" onClick={saveProfile}>
                  ✓ Simpan olahraga
                </button>
              </div>
            </>
          )}

          {activeTab === "settings" && (
            <div className="profile-settings">
              <h2>Pengaturan Akun</h2>
              <p className="form-help">
                Kelola akun dan keanggotaan SportMate kamu.
              </p>

              <div className={`pro-card ${isPro ? "pro-active" : ""}`}>
                <div className="pro-card-header">
                  <div>
                    <span className="pro-kicker">✦ SPORTMATE MEMBERSHIP</span>
                    <h2>SportMate Pro</h2>
                  </div>

                  <span className="pro-crown">♛</span>
                </div>

                <p>
                  Dapatkan lebih banyak teman olahraga dan keuntungan eksklusif
                  saat booking lapangan.
                </p>

                <div className="pro-benefits">
                  <div>
                    <span>✓</span>
                    Maksimal 50 teman di Player
                  </div>

                  <div>
                    <span>✓</span>
                    Diskon booking lapangan 10% dari harga booking
                  </div>

                  <div>
                    <span>✓</span>
                    Buat dan kelola Activity
                  </div>
                </div>

                <div className="pro-status">
                  <div>
                    <small>Status Membership</small>
                    <strong>
                      {isPro ? "SportMate Pro Aktif" : "Free Plan"}
                    </strong>
                  </div>

                  <div>
                    <small>Friendlist</small>
                    <strong>
                      {connected.length}/{connectionLimit}
                    </strong>
                  </div>
                </div>

                {!isPro ? (
                  <button className="pro-upgrade-button" onClick={onUpgradePro}>
                    ♛ SportMate Pro Rp19.900/bulan
                  </button>
                ) : (
                  <div className="pro-active-message">
                    ✓ Kamu sudah menjadi member SportMate Pro!
                  </div>
                )}

                <small className="pro-demo-note">
                  {isPro
                    ? "Status Pro aktif dalam simulasi prototype."
                    : "Upgrade saat ini merupakan simulasi untuk prototype."}
                </small>
              </div>
            </div>
          )}

          {notice && (
            <p className="notice" role="status">
              {notice}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default Profile;
