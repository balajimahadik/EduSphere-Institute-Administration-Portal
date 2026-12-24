import { Link } from 'react-router-dom'
import { LuGraduationCap, LuSettings } from 'react-icons/lu'
import '../App.css'

const NavigationBar = () => {
  return (
    <nav className="navbar-custom">

      <Link to="/dashboard" className="navbar-brand-custom">
        <div className="navbar-logo">
          <LuGraduationCap />
        </div>

        <div className="navbar-title">
          <span>EduSphere</span>
        </div>
      </Link>

      <Link
        to="/dashboard/settings"
        className="navbar-dashboard"
        aria-label="Settings"
      >
        <LuSettings size={22} />
        <span>Settings</span>
      </Link>

    </nav>
  )
}

export default NavigationBar