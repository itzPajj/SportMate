
import { useMemo, useState } from "react";

function Booking({ venues, onSelectVenue }) {
  const [selectedSport, setSelectedSport] = useState("Semua");
  const [search, setSearch] = useState("");

  const sportOptions = [
    "Semua",
    "Badminton",
    "Futsal",
    "Basketball",
    "Tennis",
    "Volleyball",
    "Padel",
  ];

  const filteredVenues = useMemo(() => {
    return venues.filter((venue) => {
      const matchesSport =
        selectedSport === "Semua" || venue.sport === selectedSport;

      const matchesSearch =
        `${venue.name} ${venue.location} ${venue.sport}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesSport && matchesSearch;
    });
  }, [venues, selectedSport, search]);

  function formatPrice(price) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);
  }

  return (
    <section className="booking-page">
      <div className="booking-heading">
        <span className="booking-kicker">SPORTMATE VENUE</span>
        <h1>Find Your Court</h1>
        <p>
          Temukan fasilitas olahraga dan pilih tempat untuk kegiatanmu.
        </p>
      </div>

      <div className="booking-filters">
        <input
          type="search"
          placeholder="Cari nama venue atau lokasi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Cari venue"
        />

        <div className="booking-sport-filters">
          {sportOptions.map((sport) => (
            <button
              key={sport}
              type="button"
              className={selectedSport === sport ? "selected" : ""}
              onClick={() => setSelectedSport(sport)}
            >
              {sport}
            </button>
          ))}
        </div>
      </div>

      <div className="booking-result-heading">
        <h2>Recommended Venues</h2>
        <span>{filteredVenues.length} venue</span>
      </div>

      {filteredVenues.length > 0 ? (
        <div className="booking-grid">
          {filteredVenues.map((venue) => (
            <article className="venue-card" key={venue.id}>
              <div className="venue-image-wrap">
                <img src={venue.image} alt={venue.name} />

                <span
                  className={`venue-availability ${
                    venue.available ? "available" : "unavailable"
                  }`}
                >
                  {venue.available ? "Available" : "Fully Booked"}
                </span>
              </div>

              <div className="venue-card-body">
                <div className="venue-card-category">{venue.sport}</div>

                <h3>{venue.name}</h3>

                <p className="venue-location">
                  📍 {venue.location}
                </p>

                <div className="venue-facilities">
                  {venue.facilities.map((facility) => (
                    <span key={facility}>{facility}</span>
                  ))}
                </div>

                <div className="venue-card-bottom">
                  <div>
                    <strong>{formatPrice(venue.pricePerHour)}</strong>
                    <small>/ jam</small>
                  </div>

                  <button
                    type="button"
                    disabled={!venue.available}
                    onClick={() => onSelectVenue(venue)}
                  >
                    {venue.available ? "Pilih Venue" : "Tidak Tersedia"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="booking-empty">
          <h3>Venue tidak ditemukan</h3>
          <p>Coba gunakan kata kunci atau kategori olahraga lain.</p>
        </div>
      )}
    </section>
  );
}

export default Booking;
