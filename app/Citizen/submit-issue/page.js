"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GoogleMap, LoadScript, Marker, StandaloneSearchBox } from "@react-google-maps/api";

const libraries = ["places"];
const mapContainerStyle = { width: "100%", height: "300px" };
const defaultCenter = { lat: -26.2041, lng: 28.0473 }; // Example: Johannesburg

export default function SubmitIssuePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    latitude: "",
    longitude: "",
    image: null,
  });
  const [message, setMessage] = useState("");
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const searchBoxRef = useRef(null);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm((prev) => ({ ...prev, image: files[0] }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Use current user location
  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setMapCenter({ lat, lng });
        setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }));
      }, (err) => {
        console.error(err);
        alert("Failed to get your location.");
      });
    }
  };

  const handlePlaceSelect = () => {
    const places = searchBoxRef.current.getPlaces();
    if (places.length === 0) return;
    const location = places[0].geometry.location;
    const lat = location.lat();
    const lng = location.lng();
    setMapCenter({ lat, lng });
    setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.latitude || !form.longitude) {
      setMessage("❌ Please fill all required fields.");
      return;
    }

    try {
      const storedData = localStorage.getItem("loginData");
      if (!storedData) throw new Error("User not logged in");
      const { user } = JSON.parse(storedData);

      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("latitude", parseFloat(form.latitude));
      formData.append("longitude", parseFloat(form.longitude));
      formData.append("userId", user.id);
      if (form.image) formData.append("image", form.image);

      const res = await fetch("http://localhost:8080/api/issues", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to submit issue");

      const data = await res.json();
      console.log("Issue submitted:", data);
      setMessage("✅ Issue submitted successfully!");
      setForm({ title: "", description: "", latitude: "", longitude: "", image: null });
    } catch (err) {
      console.error(err);
      setMessage("❌ " + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-8 w-full max-w-lg"
      >
        <h1 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">Submit an Issue</h1>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 dark:text-white"
          />
          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 dark:text-white"
          />

          {/* Google Maps Search Box */}
          <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY} libraries={libraries}>
            <StandaloneSearchBox
              onLoad={(ref) => (searchBoxRef.current = ref)}
              onPlacesChanged={handlePlaceSelect}
            >
              <input
                type="text"
                placeholder="Search location"
                className="p-3 border rounded-lg w-full focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 dark:text-white"
              />
            </StandaloneSearchBox>

            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={mapCenter}
              zoom={14}
              onClick={(e) => {
                setMapCenter({ lat: e.latLng.lat(), lng: e.latLng.lng() });
                setForm((prev) => ({ ...prev, latitude: e.latLng.lat(), longitude: e.latLng.lng() }));
              }}
            >
              <Marker position={mapCenter} />
            </GoogleMap>
          </LoadScript>

          <button
            type="button"
            onClick={detectLocation}
            className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Use My Current Location
          </button>

          <input
            name="image"
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="p-1"
          />

          {message && (
            <p className={`text-center font-medium ${message.includes("✅") ? "text-green-600" : "text-red-600"}`}>
              {message}
            </p>
          )}

          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="p-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            Submit Issue
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
