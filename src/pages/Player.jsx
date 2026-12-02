import { useState } from "react";

function Player({
  connected,
  filteredConnected,
  searchPlayer,
  setSearchPlayer,
  sports,
  connectionLimit,
  onOpenChat,
  changePage,
  pinnedPlayerIds = [],
  onTogglePin,
  onDeleteConnection,
  onPlayTogether,
  connectCountToday = 0,
}) {
  const [openMenuId, setOpenMenuId] = useState(null);

  // Player yang di-pin selalu berada di urutan paling atas.
  const sortedConnected = [...filteredConnected].sort((a, b) => {
    const aPinned = pinnedPlayerIds.includes(a.id);
    const bPinned = pinnedPlayerIds.includes(b.id);

    return Number(bPinned) - Number(aPinned);
  });

  const handlePin = (playerId) => {
    onTogglePin?.(playerId);
    setOpenMenuId(null);
  };

  const handleDelete = (playerId) => {
    const confirmed = window.confirm(
      "Yakin ingin menghapus koneksi dengan player ini?",
    );

    if (!confirmed) return;

    onDeleteConnection?.(playerId);
    setOpenMenuId(null);
  };

  return (
    <section className="player-page">
      <div className="player-hero">
        <div>
          <span className="hero-kicker">✦ CONNECT TANPA NUNGGU MATCH</span>

          <h1>
            Player kamu <span>{connected.length}</span>
          </h1>

          <p>
            Kamu sudah terhubung dengan {connected.length} player.
            <br />
            Sapa duluan, atur jadwal, gas main!
          </p>
        </div>

        <input
          value={searchPlayer}
          onChange={(e) => setSearchPlayer(e.target.value)}
          placeholder="⌕ Cari nama atau kota..."
          aria-label="Cari player"
        />
      </div>

      <div className="player-filter-row">
        {["Semua", ...sports.slice(1)].map((s) => (
          <button key={s} className={s === "Semua" ? "selected" : ""}>
            {s}
          </button>
        ))}
      </div>

      {sortedConnected.length > 0 ? (
        <div className="player-grid">
          {sortedConnected.map((player) => {
            const isPinned = pinnedPlayerIds.includes(player.id);
            const isMenuOpen = openMenuId === player.id;

            return (
              <article className="player-card" key={player.id}>
                <div className="player-card-menu">
                  <button
                    className="player-card-menu-trigger"
                    onClick={() => setOpenMenuId(isMenuOpen ? null : player.id)}
                    aria-label={`Menu ${player.name}`}
                    aria-expanded={isMenuOpen}
                  >
                    ⋮
                  </button>

                  {isMenuOpen && (
                    <div className="player-card-menu-dropdown">
                      <button onClick={() => handlePin(player.id)}>
                        <span>📌</span>
                        {isPinned ? "Unpin Player" : "Pin Player"}
                      </button>

                      <button
                        className="delete-option"
                        onClick={() => handleDelete(player.id)}
                      >
                        <span>🗑</span>
                        Delete Connection
                      </button>
                    </div>
                  )}
                </div>

                <div className={`player-card-art art-${player.color}`}>
                  <img src={player.photo} alt={`Foto ${player.name}`} />

                  <small>📍 {player.distance}</small>

                  {isPinned && <span className="player-pin-indicator">📌</span>}
                </div>

                <div className="player-card-content">
                  <h3>
                    {player.name}, <span>{player.age}</span>
                  </h3>

                  <p className="muted">📍 {player.location}</p>

                  <small className="field-label">OLAHRAGA FAVORIT</small>

                  <div className="tag-row">
                    {player.sports.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>

                  <small className="level-label">
                    SKILL <b>{player.level}</b>
                  </small>

                  <div className="player-card-actions">
                    <button
                      className="chat-player-button"
                      onClick={() => onOpenChat(player.id)}
                    >
                      <span>☏</span>
                      Chat
                    </button>

                    <button
                      className="play-together-button"
                      onClick={() => onPlayTogether(player)}
                    >
                      <span>＋</span>
                      Play Together
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          <button
            className="find-more-card"
            onClick={() => changePage("Discover")}
          >
            <span>＋</span>
            <strong>Cari partner lagi</strong>
            <small>Masih ada player seru di sekitarmu.</small>
          </button>
        </div>
      ) : (
        <div className="empty-state">
          <span>🤝</span>
          <h3>Belum ada Player</h3>

          <p>
            Connect dengan seseorang di Discover untuk mulai membangun circle
            olahraga.
          </p>

          <button
            className="primary-button"
            onClick={() => changePage("Discover")}
          >
            Cari partner
          </button>
        </div>
      )}
    </section>
  );
}

export default Player;
