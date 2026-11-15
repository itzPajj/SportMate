
import { useEffect, useState } from "react";

function useProfile() {
  const [profilePhoto, setProfilePhoto] = useState(
    () => localStorage.getItem("sportmate-profile-photo") || "",
  );

  const [profileData, setProfileData] = useState(() => {
    const defaultProfile = {
      name: "Guest User",
      age: "22",
      location: "Yogyakarta",
      bio: "Cari partner buat main rutin dan seru-seruan bareng!",
      sports: ["Badminton", "Futsal", "Running"],
    };

    try {
      const savedProfile = localStorage.getItem("sportmate-profile-data");

      return savedProfile
        ? { ...defaultProfile, ...JSON.parse(savedProfile) }
        : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });

  const [imageToCrop, setImageToCrop] = useState(null);
  const [photoError, setPhotoError] = useState("");

  // Simpan foto profil
  useEffect(() => {
    if (profilePhoto) {
      localStorage.setItem("sportmate-profile-photo", profilePhoto);
    } else {
      localStorage.removeItem("sportmate-profile-photo");
    }
  }, [profilePhoto]);

  // Simpan data profil
  useEffect(() => {
    localStorage.setItem(
      "sportmate-profile-data",
      JSON.stringify(profileData),
    );
  }, [profileData]);

  // Validasi dan baca foto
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

    reader.onerror = () => {
      setPhotoError("Gagal membaca foto. Silakan coba lagi.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  }

  return {
    profilePhoto,
    setProfilePhoto,
    profileData,
    setProfileData,
    imageToCrop,
    setImageToCrop,
    photoError,
    setPhotoError,
    handlePhotoChange,
  };
}

export default useProfile;
