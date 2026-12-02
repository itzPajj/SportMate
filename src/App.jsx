import { useEffect, useMemo, useRef, useState } from "react";
import PhotoCropModal from "./PhotoCropModal";

import { demoPlayers, indonesiaLocations } from "./data/player";
import { sports } from "./data/sport";

import Avatar from "./components/Avatar";
import SportMateLogo from "./components/SportMateLogo";
import PlayTogetherModal from "./components/PlayTogetherModal";
import Navbar from "./components/Navbar";

import Player from "./pages/Player";
import Chat from "./pages/Chat";
import Discover from "./pages/Discover";
import Profile from "./pages/Profile";
import Activity from "./pages/Activity";

import Booking from "./pages/Booking";
import { demoVenues } from "./data/venues";

function getTodayJakarta() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function App() {
  const [activePage, setActivePage] = useState("Discover");
  const [players, setPlayers] = useState(demoPlayers);
  const [connected, setConnected] = useState([]);
  const [selectedSports, setSelectedSports] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("Yogyakarta");
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatMessages, setChatMessages] = useState({});
  const [draftMessage, setDraftMessage] = useState("");
  const [playTogetherOpen, setPlayTogetherOpen] = useState(false);
  const [selectedPlayPlayer, setSelectedPlayPlayer] = useState(null);
  const [activities, setActivities] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState(null);

  const [isPro, setIsPro] = useState(() => {
    return localStorage.getItem("sportmate-pro") === "true";
  });

  const [profilePhoto, setProfilePhoto] = useState(
    () => localStorage.getItem("sportmate-profile-photo") || "",
  );

  const [profileData, setProfileData] = useState(() => {
    try {
      const savedProfile = localStorage.getItem("sportmate-profile-data");

      return savedProfile
        ? {
            name: "Guest User",
            age: "22",
            bio: "Cari partner buat main rutin dan seru-seruan bareng!",
            sports: ["Badminton", "Futsal", "Running"],
            ...JSON.parse(savedProfile),
          }
        : {
            name: "Guest User",
            age: "22",
            bio: "Cari partner buat main rutin dan seru-seruan bareng!",
            sports: ["Badminton", "Futsal", "Running"],
            bio: "Cari partner buat main rutin dan seru-seruan bareng!",
          };
    } catch {
      return {
        name: "Guest User",
        age: "22",
        location: "Yogyakarta",
        bio: "Cari partner buat main rutin dan seru-seruan bareng!",
      };
    }
  });

  const [imageToCrop, setImageToCrop] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const [searchPlayer, setSearchPlayer] = useState("");

  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [playerNotification, setPlayerNotification] = useState(false);
  const [chatNotification, setChatNotification] = useState(false);

  const [pinnedPlayerIds, setPinnedPlayerIds] = useState([]);

  const [dailyConnect, setDailyConnect] = useState(() => {
    const today = getTodayJakarta();

    try {
      const saved = JSON.parse(localStorage.getItem("sportmate-daily-connect"));

      if (saved?.date === today) {
        return {
          date: today,
          count: Number(saved.count) || 0,
        };
      }
    } catch {
      // Jika data Local Storage tidak valid, mulai dari nol.
    }

    return {
      date: today,
      count: 0,
    };
  });

  useEffect(() => {
    if (profilePhoto)
      localStorage.setItem("sportmate-profile-photo", profilePhoto);
    else localStorage.removeItem("sportmate-profile-photo");
  }, [profilePhoto]);

  useEffect(() => {
    localStorage.setItem("sportmate-profile-data", JSON.stringify(profileData));
  }, [profileData]);

  useEffect(() => {
    localStorage.setItem("sportmate-pro", String(isPro));
  }, [isPro]);

  useEffect(() => {
    localStorage.setItem(
      "sportmate-daily-connect",
      JSON.stringify(dailyConnect),
    );
  }, [dailyConnect]);

  const visiblePlayers = useMemo(() => {
    return players.filter((player) => {
      const matchesLocation =
        selectedLocation === "Semua Lokasi" ||
        player.city?.toLowerCase() === selectedLocation.toLowerCase();

      const matchesSport =
        selectedSports.length === 0 ||
        selectedSports.some((sport) => player.sports.includes(sport));

      return matchesLocation && matchesSport;
    });
  }, [players, selectedSports, selectedLocation]);

  const currentPlayer = visiblePlayers[0];
  const activeChat = connected.find((player) => player.id === selectedChat);
  const currentMessages = selectedChat ? chatMessages[selectedChat] || [] : [];
  const filteredConnected = connected.filter((player) =>
    `${player.name} ${player.location} ${player.sports.join(" ")}`
      .toLowerCase()
      .includes(searchPlayer.toLowerCase()),
  );

  const filteredLocations = indonesiaLocations.filter((location) =>
    location.toLowerCase().includes(locationSearch.toLowerCase()),
  );

  const connectionLimit = isPro ? Infinity : 10;

  function changePage(page) {
    setActivePage(page);
    setNotice("");

    if (page === "Player") {
      setPlayerNotification(false);
    }

    if (page === "Chat") {
      setChatNotification(false);
    }

    if (page !== "Chat") {
      setSelectedChat(null);
      setMobileChatOpen(false);
    }
  }

  function toggleSport(sport) {
    setSelectedSports((prev) =>
      prev.includes(sport)
        ? prev.filter((item) => item !== sport)
        : [...prev, sport],
    );
  }

  function openChat(playerId) {
    setSelectedChat(playerId);
    setMobileChatOpen(true);
    changePage("Chat");
  }

  function handleOpenPlayTogether(player) {
    setSelectedPlayPlayer(player);
    setPlayTogetherOpen(true);
  }

  function handleSelectVenue(venue) {
    setSelectedVenue(venue);
    setSelectedPlayPlayer(null);
    setPlayTogetherOpen(true);
  }

  function handleUpgradePro() {
    setIsPro(true);
    setNotice("Selamat! SportMate Pro berhasil diaktifkan.");
  }

  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const swipeStart = useRef(null);

  function handleSwipeStart(e) {
    swipeStart.current = {
      x: e.clientX,
      y: e.clientY,
    };

    setIsSwiping(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleSwipeMove(e) {
    if (!swipeStart.current) return;

    const deltaX = e.clientX - swipeStart.current.x;

    setSwipeOffset(deltaX);
  }

  function handleSwipeEnd() {
    if (swipeOffset > 100) {
      handleConnect();
    } else if (swipeOffset < -100) {
      handleSkip();
    }

    setSwipeOffset(0);
    setIsSwiping(false);
    swipeStart.current = null;
  }

  function handleConnect() {
    if (!currentPlayer) return;

    // Hindari Connect player yang sudah terhubung.
    if (connected.some((player) => player.id === currentPlayer.id)) {
      return;
    }

    // Periksa batas friendlist Free dan Pro.
    if (connected.length >= connectionLimit) {
      setNotice(
        isPro
          ? ""
          : "Batas Connect akun Free adalah 10 player. Upgrade ke Pro untuk Connect tanpa batas!",
      );
      return;
    }
    const today = getTodayJakarta();

    const currentCount = dailyConnect.date === today ? dailyConnect.count : 0;

    // Batas Connect harian yang sudah ada sebelumnya.
    if (currentCount >= 100) {
      setNotice("Batas Connect hari ini sudah tercapai. Coba lagi besok!");
      return;
    }

    setConnected((prev) => [...prev, currentPlayer]);

    setDailyConnect({
      date: today,
      count: currentCount + 1,
    });

    setPlayers((prev) =>
      prev.filter((player) => player.id !== currentPlayer.id),
    );

    setPlayerNotification(true);

    setNotice(`${currentPlayer.name} berhasil ditambahkan ke Player kamu!`);
  }

  function handleSkip() {
    if (!currentPlayer) return;
    setPlayers((prev) => prev.filter((p) => p.id !== currentPlayer.id));
    setNotice("Profil berhasil dilewati.");
  }

  function handleSendMessage() {
    const message = draftMessage.trim();

    if (!message || !selectedChat) return;

    const newMessage = {
      id: Date.now(),
      text: message,
      sender: "me",
      time: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setChatMessages((prev) => ({
      ...prev,
      [selectedChat]: [...(prev[selectedChat] || []), newMessage],
    }));

    setDraftMessage("");
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    if (!file.type.startsWith("image/")) {
      setPhotoError("File harus berupa gambar.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Ukuran foto maksimal 5 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageToCrop(reader.result);
    reader.onerror = () =>
      setPhotoError("Gagal membaca foto. Silakan coba lagi.");
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  const handleTogglePin = (playerId) => {
    setPinnedPlayerIds((current) =>
      current.includes(playerId)
        ? current.filter((id) => id !== playerId)
        : [...current, playerId],
    );
  };

  const handleDeleteConnection = (playerId) => {
    // connected berisi objek player, bukan ID.
    setConnected((current) =>
      current.filter((player) => player.id !== playerId),
    );

    // Hapus riwayat chat player tersebut.
    setChatMessages((current) => {
      const updated = { ...current };
      delete updated[playerId];
      return updated;
    });

    // Tutup percakapan jika player sedang dibuka.
    setSelectedChat((current) => (current === playerId ? null : current));

    // Hapus status pin.
    setPinnedPlayerIds((current) => current.filter((id) => id !== playerId));
  };

  function handleCreateActivity(activity) {
    setActivities((prev) => [...prev, activity]);

    setPlayTogetherOpen(false);
    setSelectedPlayPlayer(null);

    changePage("Activity");
    setNotice("Activity berhasil dibuat!");
  }

  const dailyConnectCount =
    dailyConnect.date === getTodayJakarta() ? dailyConnect.count : 0;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="logo-button" onClick={() => changePage("Discover")}>
          <SportMateLogo />
        </button>
        <Navbar
          activePage={activePage}
          changePage={changePage}
          playerNotification={playerNotification}
        />
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon">✦</span>
            <strong>Main aman, main seru</strong>
            <p>
              Ketemu partner baru? Pilih lapangan publik dan jaga komunikasi
              tetap nyaman.
            </p>
          </div>
          <button
            className="mini-profile"
            onClick={() => changePage("Profile")}
          >
            <Avatar
              player={{ avatar: "👤", color: "lime" }}
              photo={profilePhoto}
              size="sm"
            />
            <span>
              <strong>{profileData.name}</strong>
              <small>{selectedLocation}</small>
            </span>
            <span className="more-dots">···</span>
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="mobile-header">
          <button
            className="logo-button"
            onClick={() => changePage("Discover")}
          >
            <SportMateLogo />
          </button>
          <div className="location-picker">
            <button
              className="location-pill"
              aria-expanded={locationOpen}
              onClick={() => setLocationOpen((open) => !open)}
            >
              📍 <span>{selectedLocation}</span>⌄
            </button>
            {locationOpen && (
              <div className="location-dropdown">
                <input
                  autoFocus
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  placeholder="Cari kota atau daerah..."
                  aria-label="Cari lokasi"
                />
                <div className="location-options">
                  {filteredLocations.map((location) => (
                    <button
                      key={location}
                      className={selectedLocation === location ? "chosen" : ""}
                      onClick={() => {
                        setSelectedLocation(location);
                        setLocationOpen(false);
                        setLocationSearch("");
                      }}
                    >
                      {location}
                      {selectedLocation === location && <span>✓</span>}
                    </button>
                  ))}
                  {filteredLocations.length === 0 && (
                    <p>Lokasi tidak ditemukan.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className={`main-content page-${activePage.toLowerCase()}`}>
          {activePage === "Discover" && (
            <Discover
              currentPlayer={currentPlayer}
              visiblePlayers={visiblePlayers}
              connected={connected}
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              locationOpen={locationOpen}
              setLocationOpen={setLocationOpen}
              locationSearch={locationSearch}
              setLocationSearch={setLocationSearch}
              filteredLocations={filteredLocations}
              selectedSports={selectedSports}
              setSelectedSports={setSelectedSports}
              sports={sports}
              toggleSport={toggleSport}
              handleSwipeStart={handleSwipeStart}
              handleSwipeMove={handleSwipeMove}
              handleSwipeEnd={handleSwipeEnd}
              swipeOffset={swipeOffset}
              isSwiping={isSwiping}
              handleSkip={handleSkip}
              handleConnect={handleConnect}
              notice={notice}
              setPlayers={setPlayers}
              demoPlayers={demoPlayers}
              setSelectedChat={setSelectedChat}
              changePage={changePage}
            />
          )}

          {activePage === "Player" && (
            <Player
              connected={connected}
              filteredConnected={filteredConnected}
              searchPlayer={searchPlayer}
              setSearchPlayer={setSearchPlayer}
              sports={sports}
              onOpenChat={openChat}
              changePage={changePage}
              pinnedPlayerIds={pinnedPlayerIds}
              onTogglePin={handleTogglePin}
              onDeleteConnection={handleDeleteConnection}
              connectCountToday={dailyConnectCount}
              onPlayTogether={handleOpenPlayTogether}
              connectionLimit={connectionLimit}
            />
          )}

          {activePage === "Chat" && (
            <Chat
              connected={connected}
              selectedChat={selectedChat}
              setSelectedChat={setSelectedChat}
              activeChat={activeChat}
              currentMessages={currentMessages}
              draftMessage={draftMessage}
              setDraftMessage={setDraftMessage}
              handleSendMessage={handleSendMessage}
              mobileChatOpen={mobileChatOpen}
              setMobileChatOpen={setMobileChatOpen}
            />
          )}

          {activePage === "Profile" && (
            <Profile
              profileData={profileData}
              setProfileData={setProfileData}
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              indonesiaLocations={indonesiaLocations}
              sports={sports}
              profilePhoto={profilePhoto}
              handlePhotoChange={handlePhotoChange}
              connected={connected}
              chatMessages={chatMessages}
              setProfilePhoto={setProfilePhoto}
              photoError={photoError}
              setNotice={setNotice}
              notice={notice}
              isPro={isPro}
              onUpgradePro={handleUpgradePro}
              connectionLimit={connectionLimit}
            />
          )}

          {activePage === "Activity" && <Activity activities={activities} />}

          {activePage === "Booking" && (
            <Booking venues={demoVenues} onSelectVenue={handleSelectVenue} />
          )}
        </main>
      </div>

      <Navbar
        mobile
        activePage={activePage}
        changePage={changePage}
        playerNotification={playerNotification}
      />
      {playTogetherOpen && (
        <PlayTogetherModal
          initialPlayer={selectedPlayPlayer}
          initialVenue={selectedVenue}
          connected={connected}
          venues={demoVenues}
          isPro={isPro}
          onClose={() => {
            setPlayTogetherOpen(false);
            setSelectedPlayPlayer(null);
            setSelectedVenue(null);
          }}
          onCreate={handleCreateActivity}
        />
      )}
      {imageToCrop && (
        <PhotoCropModal
          image={imageToCrop}
          onCancel={() => setImageToCrop(null)}
          onSave={(croppedImage) => {
            setProfilePhoto(croppedImage);
            setImageToCrop(null);
            setPhotoError("");
          }}
        />
      )}
    </div>
  );
}

export default App;
