import { useState } from "react";
import { sports } from "../data/sport";
import { facilitySports } from "../data/venues";

function PlayTogetherModal({
  initialPlayer,
  initialVenue,
  connected,
  venues = [],
  isPro = false,
  onClose,
  onCreate,
}) {
  const availableSports = initialPlayer?.sports?.length
    ? initialPlayer.sports
    : initialVenue
      ? [initialVenue.sport]
      : sports;

  const [sport, setSport] = useState(
    initialVenue?.sport || initialPlayer?.sports?.[0] || sports[0],
  );

  const [date, setDate] = useState("");
  const [time, setTime] = useState(initialVenue?.availableSlots?.[0] || "");
  const [duration, setDuration] = useState("1");
  const [place, setPlace] = useState(initialVenue?.name || "");
  const [selectedVenueId, setSelectedVenueId] = useState(
    initialVenue?.id || "",
  );
  const [description, setDescription] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("organizer");
  const [invitedIds, setInvitedIds] = useState(
    initialPlayer ? [initialPlayer.id] : [],
  );

  const needsFacility = facilitySports.includes(sport);

  const availableVenues = venues.filter(
    (venue) => venue.sport === sport && venue.available,
  );

  const selectedVenue = venues.find(
    (venue) => String(venue.id) === String(selectedVenueId),
  );

  const serviceFee = 5000;

  const rentalPrice = selectedVenue
    ? selectedVenue.pricePerHour * Number(duration)
    : 0;

  const proDiscount = isPro && selectedVenue ? rentalPrice * 0.05 : 0;

  const total = rentalPrice - proDiscount + (selectedVenue ? serviceFee : 0);

  const participants = connected.filter((player) =>
    invitedIds.includes(player.id),
  );

  const splitCount = participants.length + 1;
  const splitAmount = Math.ceil(total / splitCount);

  function toggleInvite(playerId) {
    setInvitedIds((prev) =>
      prev.includes(playerId)
        ? prev.filter((id) => id !== playerId)
        : [...prev, playerId],
    );
  }

  function handleSportChange(value) {
    setSport(value);
    setSelectedVenueId("");
    setPlace("");
    setTime("");
  }

  function handleVenueChange(value) {
    setSelectedVenueId(value);

    const venue = venues.find((item) => String(item.id) === String(value));

    setPlace(venue?.name || "");
    setTime(venue?.availableSlots?.[0] || "");
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!date || !time) return;

    if (needsFacility) {
      if (!selectedVenue) return;
      if (!selectedVenue.availableSlots.includes(time)) return;
    } else if (!place.trim()) {
      return;
    }

    onCreate({
      id: Date.now(),
      sport,
      date,
      time,
      duration: Number(duration),
      place: selectedVenue ? selectedVenue.name : place.trim(),
      venue: selectedVenue || null,
      address: selectedVenue?.address || place.trim(),
      description: description.trim(),
      invitedIds,
      participants,
      status: "Upcoming",

      paymentMethod,
      rentalPrice,
      proDiscount,
      serviceFee: selectedVenue ? serviceFee : 0,
      total,
      splitCount,
      splitAmount,
    });
  }

  return (
    <div className="play-modal-overlay" onClick={onClose}>
      <div className="play-modal" onClick={(e) => e.stopPropagation()}>
        <div className="play-modal-header">
          <div>
            <span className="hero-kicker">✦ MAKE IT HAPPEN</span>
            <h2>Play Together</h2>
            <p>Rencanakan olahraga bareng temanmu.</p>
          </div>

          <button
            type="button"
            className="play-modal-close"
            onClick={onClose}
            aria-label="Tutup popup"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Olahraga</label>
          <select
            value={sport}
            onChange={(e) => handleSportChange(e.target.value)}
          >
            {availableSports.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <div className="play-form-row">
            <div>
              <label>Tanggal</label>
              <input
                type="date"
                value={date}
                min={new Date().toLocaleDateString("en-CA")}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Waktu</label>
              {needsFacility && selectedVenue ? (
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                >
                  {selectedVenue.availableSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                />
              )}
            </div>
          </div>

          {needsFacility ? (
            <>
              <label>Pilih Venue</label>
              <select
                value={selectedVenueId}
                onChange={(e) => handleVenueChange(e.target.value)}
                required
              >
                <option value="">Pilih venue olahraga</option>
                {availableVenues.map((venue) => (
                  <option key={venue.id} value={venue.id}>
                    {venue.name} — Rp
                    {venue.pricePerHour.toLocaleString("id-ID")}/jam
                  </option>
                ))}
              </select>

              {availableVenues.length === 0 && (
                <p className="booking-empty">
                  Belum ada venue untuk olahraga ini.
                </p>
              )}

              {selectedVenue && (
                <div className="play-selected-venue">
                  <strong>{selectedVenue.name}</strong>
                  <p>{selectedVenue.address}</p>
                  <p>
                    Rp
                    {selectedVenue.pricePerHour.toLocaleString("id-ID")}
                    /jam
                  </p>
                  <small>Slot tersedia mengikuti jadwal demo venue.</small>
                </div>
              )}

              <label>Durasi Sewa</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              >
                <option value="1">1 jam</option>
                <option value="2">2 jam</option>
                <option value="3">3 jam</option>
                <option value="4">4 jam</option>
              </select>
            </>
          ) : (
            <>
              <label>Lokasi</label>
              <input
                type="text"
                placeholder="Contoh: Stadion Mandala Krida"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                required
              />
            </>
          )}

          <label>Deskripsi</label>
          <textarea
            placeholder="Ceritakan rencana bermainmu..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />

          <label>
            Invite Friends <span>(Optional)</span>
          </label>

          <div className="play-invite-list">
            {connected.length > 0 ? (
              connected.map((player) => (
                <label className="play-invite-item" key={player.id}>
                  <input
                    type="checkbox"
                    checked={invitedIds.includes(player.id)}
                    onChange={() => toggleInvite(player.id)}
                  />

                  <span>{player.name}</span>

                  {player.id === initialPlayer?.id && <small>Selected</small>}
                </label>
              ))
            ) : (
              <p>Belum ada teman yang bisa diundang.</p>
            )}
          </div>

          {needsFacility && selectedVenue && (
            <div className="play-payment-section">
              <h3>Rincian Biaya</h3>

              <div className="play-price-row">
                <span>Sewa venue ({duration} jam)</span>
                <span>Rp{rentalPrice.toLocaleString("id-ID")}</span>
              </div>

              {isPro && (
                <div className="play-price-row pro-discount">
                  <span>Diskon Pro 5%</span>
                  <span>-Rp{proDiscount.toLocaleString("id-ID")}</span>
                </div>
              )}

              <div className="play-price-row">
                <span>Biaya layanan</span>
                <span>Rp{serviceFee.toLocaleString("id-ID")}</span>
              </div>

              <div className="play-price-row play-price-total">
                <strong>Total</strong>
                <strong>Rp{total.toLocaleString("id-ID")}</strong>
              </div>

              <label>Metode Pembayaran</label>

              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="organizer">Organizer Pays</option>
                <option value="split">Split Bill</option>
              </select>

              {paymentMethod === "split" && (
                <div className="play-split-info">
                  <strong>
                    Rp{splitAmount.toLocaleString("id-ID")} / orang
                  </strong>
                  <p>
                    Dibagi rata kepada {splitCount} orang (termasuk kamu sebagai
                    organizer).
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="play-modal-actions">
            <button
              type="button"
              className="play-cancel-button"
              onClick={onClose}
            >
              Batal
            </button>

            <button type="submit" className="play-create-button">
              Create Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PlayTogetherModal;
