import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Modal, Button } from 'react-bootstrap'

import { useSettings } from '../Context/SettingsContext.jsx'

import { LuLayoutDashboard } from 'react-icons/lu'
import { PiStudentDuotone } from 'react-icons/pi'
import {
  FiCamera,
  FiEye,
  FiUpload,
  FiTrash2,
  FiLogOut
} from 'react-icons/fi'

import { FaDiscourse } from 'react-icons/fa'
import { IoIosSettings } from 'react-icons/io'
import { MdOutlinePayment } from 'react-icons/md'

const Sidebar = () => {

  const loc = useLocation()
  const navigate = useNavigate()

  // Global Profile Context

  const {
    profile,
    profileLoading,
    updateProfile
  } = useSettings()

  const name = profile?.name || ''
  const image = profile?.avatar || ''

  const [editName, setEditName] = useState('')
  const [showPopup, setShowPopup] = useState(false)
  const [viewImage, setViewImage] = useState(false)
  const [logoutHovered, setLogoutHovered] = useState(false)
  const [saving, setSaving] = useState(false)

  // Open Profile Modal

  const openProfile = () => {

    setEditName(name)
    setShowPopup(true)

  }

  // Compress Profile Picture

  const compressImage = (file) => {

    return new Promise((resolve, reject) => {

      const reader = new FileReader()

      reader.onerror = reject

      reader.onload = () => {

        const img = new Image()

        img.onerror = reject

        img.onload = () => {

          const canvas = document.createElement('canvas')

          const maxSize = 300

          const scale = Math.min(
            maxSize / img.width,
            maxSize / img.height,
            1
          )

          canvas.width = Math.max(
            1,
            Math.round(img.width * scale)
          )

          canvas.height = Math.max(
            1,
            Math.round(img.height * scale)
          )

          const ctx = canvas.getContext('2d')

          if (!ctx) {

            reject(new Error('Unable to process image'))
            return

          }

          ctx.fillStyle = '#ffffff'

          ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
          )

          ctx.drawImage(
            img,
            0,
            0,
            canvas.width,
            canvas.height
          )

          resolve(
            canvas.toDataURL('image/jpeg', 0.7)
          )

        }

        img.src = reader.result

      }

      reader.readAsDataURL(file)

    })

  }

  // Upload and Save Profile Picture

  const updateImage = async (e) => {

    const file = e.target.files?.[0]

    e.target.value = ''

    if (!file || saving) return

    if (!file.type.startsWith('image/')) {

      alert('Please select a valid image')

      return

    }

    if (file.size > 10 * 1024 * 1024) {

      alert('Please select an image smaller than 10 MB')

      return

    }

    try {

      setSaving(true)

      const compressedImage = await compressImage(file)

      const savedProfile = await updateProfile({

        avatar: compressedImage

      })

      if (savedProfile.avatar !== compressedImage) {

        throw new Error('API did not save the complete image')

      }

      alert('Profile picture saved successfully!')

    } catch (error) {

      console.error('Error saving profile picture:', error)

      alert('Unable to save profile picture. Please check MockAPI.')

    } finally {

      setSaving(false)

    }

  }

  // Delete Profile Picture

  const deleteImage = async () => {

    if (saving) return

    const confirmed = window.confirm(
      'Are you sure you want to remove your profile picture?'
    )

    if (!confirmed) return

    try {

      setSaving(true)

      await updateProfile({

        avatar: ''

      })

      alert('Profile picture removed successfully!')

    } catch (error) {

      console.error('Error deleting profile picture:', error)

      alert('Unable to remove profile picture')

    } finally {

      setSaving(false)

    }

  }

  // Save Administrator Name

  const saveProfile = async () => {

    if (!editName.trim()) {

      alert('Please enter your name')

      return

    }

    try {

      setSaving(true)

      await updateProfile({

        name: editName.trim()

      })

      setShowPopup(false)

      alert('Profile updated successfully!')

    } catch (error) {

      console.error('Error updating profile:', error)

      alert('Unable to update profile')

    } finally {

      setSaving(false)

    }

  }

  // Sidebar Link Styling

  const linkStyle = (isActive) => ({

    textDecoration: 'none',
    color: isActive ? '#18181B' : '#E4E4E7',
    fontWeight: isActive ? '600' : '400',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px',
    borderRadius: '6px',

    backgroundColor:
      isActive ? '#EAB308' : 'transparent'

  })

  // Sidebar Navigation

  const navigationItems = [

    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LuLayoutDashboard
    },

    {
      name: 'Students',
      path: '/dashboard/students',
      icon: PiStudentDuotone
    },

    {
      name: 'Course',
      path: '/dashboard/course',
      icon: FaDiscourse
    },

    {
      name: 'Payments',
      path: '/dashboard/payments',
      icon: MdOutlinePayment
    },

    {
      name: 'Settings',
      path: '/dashboard/settings',
      icon: IoIosSettings
    }

  ]

  // Logout

  const handleLogout = () => {

    localStorage.removeItem("isLoggedIn");

    navigate("/", { replace: true });

};

  return (

    <aside
      className="sidebar"
      style={{
        width: '240px',
        flexShrink: 0,
        minHeight: '100%',
        backgroundColor: 'var(--portal-sidebar)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto'
      }}
    >

      {/* Administrator Profile */}

      <div className="text-center mb-4">

        <button
          type="button"
          onClick={openProfile}
          disabled={profileLoading || saving}
          aria-label="Edit profile"
          style={{
            width: '100px',
            height: '100px',
            margin: 'auto',
            borderRadius: '50%',
            backgroundColor: '#2B2B33',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            border: '2px solid #f4f4f3',
            overflow: 'hidden',
            padding: 0
          }}
        >

          {profileLoading ? (

            <div
              className="spinner-border text-warning"
              role="status"
            />

          ) : image ? (

            <img
              src={image}
              alt="Profile"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />

          ) : (

            <FiCamera
              size={35}
              color="#e3e3e3"
            />

          )}

        </button>

        <h6
          className="fw-bold mt-3 mb-1"
          style={{
            color: '#F4F4F5',
            overflowWrap: 'anywhere'
          }}
        >

          {profileLoading
            ? 'Loading...'
            : name || 'Enter Your Name'}

        </h6>

      </div>

      {/* Edit Profile Modal */}

      <Modal
        show={showPopup}
        onHide={() => {

          if (!saving) setShowPopup(false)

        }}
        centered
      >

        <Modal.Header closeButton={!saving}>

          <Modal.Title>
            Edit Profile
          </Modal.Title>

        </Modal.Header>

        <Modal.Body className="text-center p-4">

          <input
            type="text"
            className="form-control mb-3"
            placeholder="Enter Your Name"
            value={editName}
            onChange={(e) =>
              setEditName(e.target.value)
            }
            disabled={saving}
          />

          {image && (

            <>

              <img
                src={image}
                alt="Profile"
                width="120"
                height="120"
                className="rounded-circle mb-3"
                style={{
                  objectFit: 'cover'
                }}
              />

              <div className="d-flex justify-content-center gap-2 mb-3">

                <Button
                  variant="primary"
                  disabled={saving}
                  onClick={() => {

                    setViewImage(true)
                    setShowPopup(false)

                  }}
                >

                  <FiEye /> View

                </Button>

                <Button
                  variant="danger"
                  onClick={deleteImage}
                  disabled={saving}
                >

                  <FiTrash2 /> Delete

                </Button>

              </div>

            </>

          )}

          {/* Upload Profile Picture */}

          <label
            htmlFor="profileImage"
            className={`btn btn-success ${
              saving ? 'disabled' : ''
            }`}
          >

            <FiUpload />

            {' '}

            {saving
              ? 'Processing...'
              : 'Update Picture'}

          </label>

          <input
            type="file"
            id="profileImage"
            accept="image/*"
            hidden
            onChange={updateImage}
            disabled={saving}
          />

          <p className="small text-muted mt-2 mb-0">

            Profile pictures are automatically compressed
            before uploading.

          </p>

          {/* Save Profile */}

          <Button
            variant="warning"
            className="w-100 mt-3 fw-semibold"
            onClick={saveProfile}
            disabled={saving}
          >

            {saving
              ? 'Saving...'
              : 'Save Changes'}

          </Button>

        </Modal.Body>

      </Modal>

      {/* View Profile Picture Modal */}

      <Modal
        show={viewImage}
        onHide={() => setViewImage(false)}
        centered
      >

        <Modal.Header closeButton>

          <Modal.Title>
            Profile Picture
          </Modal.Title>

        </Modal.Header>

        <Modal.Body className="text-center p-4">

          {image && (

            <img
              src={image}
              alt="Profile"
              className="img-fluid rounded"
              style={{
                maxHeight: '400px'
              }}
            />

          )}

        </Modal.Body>

        <Modal.Footer>

          <Button
            variant="secondary"
            onClick={() => {

              setViewImage(false)
              setShowPopup(true)

            }}
          >

            Back

          </Button>

        </Modal.Footer>

      </Modal>

      {/* Admin Heading */}

      <div
        style={{
          color: '#ebd182',
          fontSize: '18px',
          fontWeight: 'bold',
          marginBottom: '15px',
          textAlign: 'center'
        }}
      >

        Admin

      </div>

      {/* Navigation Links */}

      <ul
        style={{
          listStyleType: 'none',
          padding: 0,
          margin: 0
        }}
      >

        {navigationItems.map((item) => {

          const Icon = item.icon

          const isActive =
            loc.pathname.toLowerCase() === item.path

          return (

            <li
              className="mb-2"
              key={item.path}
            >

              <Link
                to={item.path}
                style={linkStyle(isActive)}
              >

                <Icon size={20} />

                {item.name}

              </Link>

            </li>

          )

        })}

      </ul>

      {/* Logout Button */}

      <button
        type="button"
        onClick={handleLogout}
        onMouseEnter={() =>
          setLogoutHovered(true)
        }
        onMouseLeave={() =>
          setLogoutHovered(false)
        }
        style={{
          marginTop: 'auto',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          padding: '10px',

          backgroundColor:
            logoutHovered
              ? '#525257'
              : 'transparent',

          color:
            logoutHovered
              ? '#EAB308'
              : '#E4E4E7',

          border: 'none',
          borderRadius: '6px',
          fontSize: '16px',
          fontWeight: '500',
          cursor: 'pointer',

          transition:
            'background-color 0.2s ease, color 0.2s ease'
        }}
      >

        <span>Logout</span>

        <FiLogOut size={18} />

      </button>

    </aside>

  )

}

export default Sidebar