import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo
} from "react";

import axios from "axios";

const PROFILE_URL =
  "https://6b126708346a7b14ea74eedc.mockapi.io/api/v2/profile";

const SettingsContext = createContext(null);

const defaultSettings = {
  instituteName: "",
  instituteEmail: "",
  institutePhone: "",
  address: "",
  theme: "Light"
};

export function SettingsProvider({ children }) {

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [settings, setSettings] = useState(() => {

    try {

      const saved = JSON.parse(
        localStorage.getItem("portalSettings") || "{}"
      );

      return {
        instituteName: saved.instituteName || "",
        instituteEmail: saved.instituteEmail || "",
        institutePhone: saved.institutePhone || "",
        address: saved.address || "",
        theme: saved.theme === "Dark" ? "Dark" : "Light"
      };

    } catch {

      return defaultSettings;

    }

  });

  // Fetch Profile

  const fetchProfile = useCallback(async () => {

    try {

      setProfileLoading(true);

      const res = await axios.get(PROFILE_URL);

      setProfile(
        Array.isArray(res.data)
          ? res.data[0] || null
          : null
      );

    } catch (error) {

      console.error("Failed to fetch profile:", error);

    } finally {

      setProfileLoading(false);

    }

  }, []);

  useEffect(() => {

    fetchProfile();

  }, [fetchProfile]);

  // Update Profile

  const updateProfile = useCallback(async (changes) => {

    const latest = await axios.get(PROFILE_URL);

    const current = Array.isArray(latest.data)
      ? latest.data[0]
      : null;

    const payload = {
      ...current,
      ...changes
    };

    const res = current?.id
      ? await axios.put(
          `${PROFILE_URL}/${current.id}`,
          payload
        )
      : await axios.post(PROFILE_URL, payload);

    setProfile(res.data);

    return res.data;

  }, []);

  // Update Settings

  const updateSettings = useCallback((changes) => {

    setSettings((prev) => ({
      ...prev,
      ...changes
    }));

  }, []);

  // Save Settings Automatically

  useEffect(() => {

    try {

      localStorage.setItem(
        "portalSettings",
        JSON.stringify(settings)
      );

    } catch (error) {

      console.error("Unable to save settings:", error);

    }

  }, [settings]);

  // Global Dark Mode

  const dark = settings.theme === "Dark";

  useEffect(() => {

    const theme = dark ? "dark" : "light";

    document.documentElement.setAttribute(
      "data-theme",
      theme
    );

    document.documentElement.setAttribute(
      "data-bs-theme",
      theme
    );

  }, [dark]);

  // Change Theme Immediately

  const changeTheme = useCallback((theme) => {

    updateSettings({
      theme: theme === "Dark" ? "Dark" : "Light"
    });

  }, [updateSettings]);

  const value = useMemo(() => ({

    profile,
    profileLoading,
    fetchProfile,
    updateProfile,
    settings,
    updateSettings,
    changeTheme,
    dark

  }), [
    profile,
    profileLoading,
    fetchProfile,
    updateProfile,
    settings,
    updateSettings,
    changeTheme,
    dark
  ]);

  return (

    <SettingsContext.Provider value={value}>

      {children}

    </SettingsContext.Provider>

  );

}

export function useSettings() {

  const context = useContext(SettingsContext);

  if (!context) {

    throw new Error(
      "useSettings must be used inside SettingsProvider"
    );

  }

  return context;

}

export default SettingsContext;