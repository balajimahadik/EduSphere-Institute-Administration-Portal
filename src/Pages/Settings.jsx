import React, { useState, useEffect } from "react";

import { useSettings } from "../Context/SettingsContext.jsx";

const tabs = [
  "Profile",
  "Institute",
  "Appearance"
];

const Settings = () => {

  const {
    profile,
    profileLoading,
    updateProfile,
    settings,
    updateSettings,
    changeTheme,
    dark
  } = useSettings();

  const [activeTab, setActiveTab] = useState("Profile");
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [instituteForm, setInstituteForm] = useState({
    instituteName: settings.instituteName,
    instituteEmail: settings.instituteEmail,
    institutePhone: settings.institutePhone,
    address: settings.address
  });

  // Load Profile

  useEffect(() => {

    if (profile) {

      setProfileForm({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || ""
      });

    }

  }, [profile]);

  // Profile Input Handler

  function handleProfileChange(e) {

    const { name, value } = e.target;

    setProfileForm((prev) => ({
      ...prev,
      [name]: value
    }));

  }

  // Institute Input Handler

  function handleInstituteChange(e) {

    const { name, value } = e.target;

    setInstituteForm((prev) => ({
      ...prev,
      [name]: value
    }));

  }

  // Save Profile

  async function saveProfile(e) {

    e.preventDefault();

    if (!profileForm.name.trim()) {

      alert("Please enter your name");

      return;

    }

    try {

      setSaving(true);

      await updateProfile({

        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim()

      });

      alert("Profile updated successfully!");

    } catch (error) {

      console.error(error);

      alert("Failed to update profile");

    } finally {

      setSaving(false);

    }

  }

  // Save Institute

  function saveInstitute(e) {

    e.preventDefault();

    updateSettings(instituteForm);

    alert("Institute details saved successfully!");

  }

  // Reusable Input Component

  function renderInput(
    label,
    name,
    form,
    handler,
    type = "text"
  ) {

    return (

      <div className="mb-3">

        <label
          htmlFor={`setting-${name}`}
          className="form-label fw-semibold"
        >
          {label}
        </label>

        <input
          id={`setting-${name}`}
          type={type}
          name={name}
          className="form-control"
          value={form[name]}
          onChange={handler}
          placeholder={`Enter ${label.toLowerCase()}`}
          required={name === "name"}
        />

      </div>

    );

  }

  return (

    <div
      className="portal-page"
      style={{
        minHeight: "100%",
        width: "100%",
        background: "var(--portal-bg)",
        padding: "25px"
      }}
    >

      <h3 className="text-white fw-bold mb-1">
        Settings
      </h3>

      <p className="text-white mb-4">
        Manage your EduSphere preferences.
      </p>

      <div className="row g-3">

        {/* Settings Navigation */}

        <div className="col-lg-3">

          <div className="card border-0 shadow-sm p-3">

            {tabs.map((tab) => (

              <button
                type="button"
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="btn text-start mb-2"
                style={{
                  backgroundColor:
                    activeTab === tab
                      ? "#EAB308"
                      : "transparent",

                  color:
                    activeTab === tab
                      ? "#18181b"
                      : "var(--portal-text)",

                  fontWeight:
                    activeTab === tab ? "600" : "400"
                }}
              >
                {tab}
              </button>

            ))}

          </div>

        </div>

        {/* Settings Content */}

        <div className="col-lg-9">

          <div className="card border-0 shadow-sm p-4">

            {/* Profile Settings */}

            {activeTab === "Profile" && (

              <>

                <h4 className="fw-bold">
                  Profile Settings
                </h4>

                <p className="text-muted">
                  Manage your administrator profile.
                </p>

                {profileLoading ? (

                  <div className="text-center py-4">

                    <div
                      className="spinner-border text-warning"
                      role="status"
                    />

                    <p className="mt-2">
                      Loading profile...
                    </p>

                  </div>

                ) : (

                  <form onSubmit={saveProfile}>

                    <div className="text-center mb-4">

                      {profile?.avatar ? (

                        <img
                          src={profile.avatar}
                          alt="Admin Profile"
                          style={{
                            width: "100px",
                            height: "100px",
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: "3px solid #EAB308"
                          }}
                        />

                      ) : (

                        <div
                          style={{
                            width: "100px",
                            height: "100px",
                            margin: "auto",
                            borderRadius: "50%",
                            background: "#EAB308",
                            color: "#18181b",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "35px",
                            fontWeight: "bold"
                          }}
                        >

                          {profileForm.name
                            .charAt(0)
                            .toUpperCase() || "A"}

                        </div>

                      )}

                      <h5 className="mt-3 mb-1">

                        {profileForm.name || "Admin"}

                      </h5>

                      <small className="text-muted">
                        Administrator
                      </small>

                    </div>

                    {renderInput(
                      "Full Name",
                      "name",
                      profileForm,
                      handleProfileChange
                    )}

                    {renderInput(
                      "Email Address",
                      "email",
                      profileForm,
                      handleProfileChange,
                      "email"
                    )}

                    {renderInput(
                      "Mobile Number",
                      "phone",
                      profileForm,
                      handleProfileChange,
                      "tel"
                    )}

                    <button
                      type="submit"
                      className="btn btn-warning fw-semibold"
                      disabled={saving}
                    >

                      {saving ? "Saving..." : "Save Profile"}

                    </button>

                  </form>

                )}

              </>

            )}

            {/* Institute Settings */}

            {activeTab === "Institute" && (

              <>

                <h4 className="fw-bold">
                  Institute Settings
                </h4>

                <p className="text-muted">
                  Manage your training institute information.
                </p>

                <form onSubmit={saveInstitute}>

                  {renderInput(
                    "Institute Name",
                    "instituteName",
                    instituteForm,
                    handleInstituteChange
                  )}

                  {renderInput(
                    "Institute Email",
                    "instituteEmail",
                    instituteForm,
                    handleInstituteChange,
                    "email"
                  )}

                  {renderInput(
                    "Contact Number",
                    "institutePhone",
                    instituteForm,
                    handleInstituteChange,
                    "tel"
                  )}

                  <div className="mb-3">

                    <label
                      htmlFor="instituteAddress"
                      className="form-label fw-semibold"
                    >
                      Institute Address
                    </label>

                    <textarea
                      id="instituteAddress"
                      name="address"
                      rows="4"
                      className="form-control"
                      value={instituteForm.address}
                      onChange={handleInstituteChange}
                      placeholder="Enter institute address"
                    />

                  </div>

                  <button
                    type="submit"
                    className="btn btn-warning fw-semibold"
                  >
                    Save Institute Details
                  </button>

                </form>

              </>

            )}

            {/* Appearance Settings */}

            {activeTab === "Appearance" && (

              <>

                <h4 className="fw-bold">
                  Appearance Settings
                </h4>

                <p className="text-muted">
                  Customize your entire EduSphere website.
                </p>

                <div className="row g-3 mb-4">

                  {["Light", "Dark"].map((theme) => (

                    <div
                      className="col-md-6"
                      key={theme}
                    >

                      <button
                        type="button"
                        aria-pressed={settings.theme === theme}
                        onClick={() => changeTheme(theme)}
                        style={{
                          width: "100%",
                          padding: "30px",
                          borderRadius: "10px",
                          cursor: "pointer",

                          backgroundColor:
                            theme === "Light"
                              ? "#f4f4f5"
                              : "#18181b",

                          color:
                            theme === "Light"
                              ? "#18181b"
                              : "#ffffff",

                          border:
                            settings.theme === theme
                              ? "3px solid #EAB308"
                              : "1px solid #a1a1aa"
                        }}
                      >

                        <div
                          style={{
                            fontSize: "35px",
                            marginBottom: "10px"
                          }}
                        >

                          {theme === "Light" ? "☀️" : "🌙"}

                        </div>

                        <h5 className="fw-bold">

                          {theme} Mode

                        </h5>

                        <small>

                          {settings.theme === theme
                            ? "Currently Active"
                            : "Click to Apply"}

                        </small>

                      </button>

                    </div>

                  ))}

                </div>

                <div
                  className="border rounded p-3"
                  style={{
                    background: "var(--portal-surface)"
                  }}
                >

                  <strong>Current Theme: </strong>

                  {dark ? "Dark Mode" : "Light Mode"}

                  <p className="small text-muted mb-0 mt-2">

                    Your theme is applied automatically
                    and saved for your next visit.

                  </p>

                </div>

              </>

            )}

          </div>

        </div>

      </div>

    </div>

  );

};

export default Settings;